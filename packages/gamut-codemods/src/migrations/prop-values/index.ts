import type {
  ASTPath,
  Collection,
  JSCodeshift,
  JSXAttribute,
  JSXOpeningElement,
} from 'jscodeshift';

import type { ComponentPropChanges, PropChange } from '../../lib/manifest';
import { isStringLiteral, nameOf } from '../../lib/module-strings';
import type { Edit, SpliceMigration, Warn } from '../../lib/types';

/*
  Renames props and rewrites their string values on specific Gamut
  components, from the manifest's componentProps table. The same prop name
  takes different old values on different components (Input's `size` had
  `base`, Button's had `normal`), so a rule only applies to the
  components it names.

  Components are matched through their imports from the package in the
  table, so aliases work (`import { FillButton as Btn }`) and a local
  component with the same name is left alone.

  Only literals are rewritten: as `prop="old"`, `prop={'old'}` or
  `prop={1}`, in either branch of a ternary (`prop={cond ? 'old' :
  'other'}`), and in the type of a prop that a Gamut attribute passes
  through (`size?: 'small' | 'normal'`, with `size = 'normal'` as its
  default). The type rewrite only applies to string values, and only when
  the file passes a prop of that name to a Gamut component. Any other
  expression for a prop that has values to convert is left alone with a
  warning, which names where the expression's values are declared.

  A prop that changed shape swaps the whole attribute (`shadow="outline"`
  -> `outline`), and a removed prop is dropped with a warning.

  Idempotent: the new values aren't keys in any table, and a renamed,
  replaced or dropped prop is no longer matched under its old name.
*/

const hasOwn = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key);

/*
  Local binding name -> the component it imports: the table's components,
  or every import from the package when the table has `anyComponent` rules.
*/
const componentLocals = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges
) => {
  const locals = new Map<string, string>();
  root
    .find(j.ImportDeclaration, { source: { value: config.package } })
    .forEach((path) => {
      for (const spec of path.node.specifiers ?? []) {
        if (spec.type !== 'ImportSpecifier') continue;
        const imported = nameOf(spec.imported);
        if (!config.anyComponent && !hasOwn(config.components, imported)) {
          continue;
        }
        locals.set(nameOf(spec.local ?? spec.imported), imported);
      }
    });
  return locals;
};

const propsFor = (config: ComponentPropChanges, component: string) => ({
  ...config.anyComponent,
  ...(hasOwn(config.components, component) ? config.components[component] : {}),
});

/*
  A literal's value as text, as the tables key it: `'small'`, `1`, `-1`,
  `false`.
*/
interface Literal {
  value: string;
  numeric: boolean;
  boolean?: boolean;
  start: number;
  end: number;
}

const literalOf = (node: unknown): Literal | undefined => {
  if (isStringLiteral(node)) {
    return {
      value: node.value,
      numeric: false,
      start: node.start,
      end: node.end,
    };
  }
  const n = node as {
    type?: string;
    value?: unknown;
    operator?: string;
    argument?: unknown;
    start: number;
    end: number;
  } | null;
  if (!n) return undefined;
  const isBoolean =
    n.type === 'BooleanLiteral' ||
    (n.type === 'Literal' && typeof n.value === 'boolean');
  if (isBoolean) {
    return {
      value: String(n.value),
      numeric: false,
      boolean: true,
      start: n.start,
      end: n.end,
    };
  }
  const isNumber =
    n.type === 'NumericLiteral' ||
    (n.type === 'Literal' && typeof n.value === 'number');
  if (isNumber) {
    return {
      value: String(n.value),
      numeric: true,
      start: n.start,
      end: n.end,
    };
  }
  if (n.type === 'UnaryExpression' && n.operator === '-') {
    const inner = literalOf(n.argument);
    if (inner?.numeric) {
      return {
        value: `-${inner.value}`,
        numeric: true,
        start: n.start,
        end: n.end,
      };
    }
  }
  return undefined;
};

/* Only the parts of an expression that can carry the prop's value. */
interface ValueExpression {
  type: string;
  name?: string;
  left?: ValueExpression;
  right?: ValueExpression;
  consequent?: ValueExpression;
  alternate?: ValueExpression;
}

/* `a`, `a || b`, and `c ? a : b` give `a` and `b`. Anything else gives none. */
const valueNames = (expression: ValueExpression): string[] => {
  if (expression.type === 'Identifier' && expression.name) {
    return [expression.name];
  }
  const parts =
    expression.type === 'LogicalExpression'
      ? [expression.left, expression.right]
      : expression.type === 'ConditionalExpression'
      ? [expression.consequent, expression.alternate]
      : [];
  return parts.flatMap((part) => (part ? valueNames(part) : []));
};

const attributeExpression = (attr: JSXAttribute) =>
  attr.value?.type === 'JSXExpressionContainer'
    ? (attr.value.expression as unknown as ValueExpression)
    : undefined;

/* Where a value's identifier was declared, so the warning says where to look. */
const declarationNote = (path: ASTPath, name: string) => {
  const binding = path.scope?.lookup(name)?.getBindings()[name]?.[0];
  if (!binding) return `${name} is not declared in this file`;
  if (binding.parent?.node.type.startsWith('Import')) {
    return `${name} is imported`;
  }
  const loc = (binding.node as { loc?: { start: { line: number } } | null })
    .loc;
  return loc
    ? `${name} is declared at line ${loc.start.line}`
    : `${name} is declared in this file`;
};

interface Context {
  source: string;
  warn: Warn;
  path: ASTPath<JSXOpeningElement>;
  // Dropped attributes, for the unused-declaration cleanup.
  dropped: JSXAttribute[];
}

/*
  The new text for a literal. A string keeps the source's quote style; a
  number becomes a string, in `quote` (the attribute form `"x"` when the
  number stood alone in its braces).
*/
const literalEdit = (
  literal: Literal,
  values: Record<string, string>,
  source: string,
  quote = "'"
): Edit | undefined => {
  if (!hasOwn(values, literal.value)) return undefined;
  const q = literal.numeric || literal.boolean ? quote : source[literal.start];
  return {
    start: literal.start,
    end: literal.end,
    text: `${q}${values[literal.value]}${q}`,
  };
};

/* Drops an attribute and the whitespace before it. */
const dropEdit = (attr: JSXAttribute, source: string): Edit => {
  const { start, end } = attr as unknown as { start: number; end: number };
  let from = start;
  while (from > 0 && /\s/.test(source[from - 1])) from -= 1;
  return { start: from, end, text: '' };
};

/* An expression already on the new scale, like `zIndexes.modal + 1`. */
const isTrusted = (expression: unknown, roots: string[]): boolean => {
  const n = expression as {
    type?: string;
    name?: string;
    object?: unknown;
    left?: unknown;
    right?: unknown;
  } | null;
  if (!n || roots.length === 0) return false;
  if (n.type === 'MemberExpression') {
    let object = n.object as typeof n;
    while (object?.type === 'MemberExpression') {
      object = object.object as typeof n;
    }
    return object?.type === 'Identifier' && roots.includes(object.name!);
  }
  if (n.type === 'BinaryExpression') {
    const ok = (side: unknown) => isTrusted(side, roots) || !!literalOf(side);
    return (
      (isTrusted(n.left, roots) || isTrusted(n.right, roots)) &&
      ok(n.left) &&
      ok(n.right)
    );
  }
  return false;
};

const attributeEdits = (
  attr: JSXAttribute,
  change: PropChange,
  component: string,
  { source, warn, path, dropped }: Context
): Edit[] => {
  const name = attr.name as unknown as {
    name: string;
    start: number;
    end: number;
  };
  const label = `${component} ${name.name}`;
  const noteFor = (value: string) =>
    change.notes && hasOwn(change.notes, value)
      ? change.notes[value]
      : undefined;

  const drop = () => {
    dropped.push(attr);
    return dropEdit(attr, source);
  };

  if (change.removed) {
    warn(
      path.node,
      `${label} was removed, so it was dropped. ${change.removed}`
    );
    return [drop()];
  }

  const container = attr.value?.type === 'JSXExpressionContainer';
  const expression = attributeExpression(attr);
  const whole = container ? literalOf(expression) : literalOf(attr.value);

  if (change.replace) {
    if (whole && hasOwn(change.replace, whole.value)) {
      const text = change.replace[whole.value];
      const note = noteFor(whole.value);
      if (note) warn(path.node, `${label} '${whole.value}': ${note}`);
      return [
        text === null
          ? drop()
          : {
              start: (attr as unknown as { start: number }).start,
              end: (attr as unknown as { end: number }).end,
              text,
            },
      ];
    }
    const hint = change.hint ? ` ${change.hint}` : '';
    if (whole) {
      warn(
        path.node,
        `${label} ${whole.value} has no replacement, so it was left alone. Check it by hand.${hint}`
      );
      return [];
    }
    const code =
      expression && expression.type !== 'JSXEmptyExpression'
        ? source.slice(
            (expression as unknown as { start: number }).start,
            (expression as unknown as { end: number }).end
          )
        : undefined;
    if (code !== undefined && change.dynamic) {
      const simple = /^[\w$.]+$/.test(code);
      const text = change.dynamic(simple ? code : `(${code})`);
      warn(
        path.node,
        `${label}={${code}} is not a literal, so it became ${text}. Check it by hand.${hint}`
      );
      return [
        {
          start: (attr as unknown as { start: number }).start,
          end: (attr as unknown as { end: number }).end,
          text,
        },
      ];
    }
    if (attr.value) {
      warn(
        path.node,
        `${label} is not a literal, so it was not converted. Check its value by hand.${hint}`
      );
      return [];
    }
  }

  if (
    change.floor &&
    whole?.numeric &&
    Number(whole.value) <= change.floor.value
  ) {
    if (!change.floor.quiet?.includes(whole.value)) {
      warn(
        path.node,
        `${label}={${whole.value}} was dropped. ${change.floor.note}`
      );
    }
    return [drop()];
  }

  const edits: Edit[] = [];
  if (change.rename) {
    edits.push({ start: name.start, end: name.end, text: change.rename });
  }

  const { values } = change;
  if (!values || !attr.value) return edits;

  const warnNumber = (literal: Literal) => {
    if (
      literal.numeric &&
      change.otherNumbers &&
      !hasOwn(values, literal.value) &&
      !hasOwn(change.replace ?? {}, literal.value)
    ) {
      warn(
        path.node,
        `${label}={${literal.value}} was left as a number. ${
          noteFor(literal.value) ?? change.otherNumbers
        }`
      );
    }
  };
  const noteLiteral = (literal: Literal) => {
    const note = hasOwn(values, literal.value) && noteFor(literal.value);
    if (note) warn(path.node, `${label} ${literal.value}: ${note}`);
  };

  if (whole) {
    warnNumber(whole);
    noteLiteral(whole);
    /* A lone number swaps its braces too: `{1}` -> `"foreground"`. */
    const target =
      whole.numeric && container
        ? {
            ...whole,
            start: (attr.value as unknown as { start: number }).start,
            end: (attr.value as unknown as { end: number }).end,
          }
        : whole;
    const edit = literalEdit(target, values, source, '"');
    return edit ? [...edits, edit] : edits;
  }
  if (!expression) return edits;
  if (isTrusted(expression, change.trustedRoots ?? [])) return edits;

  const isTernary = expression.type === 'ConditionalExpression';
  const branches: unknown[] = isTernary
    ? [expression.consequent, expression.alternate]
    : [expression];

  for (const branch of branches) {
    const literal = literalOf(branch);
    if (!literal) continue;
    warnNumber(literal);
    noteLiteral(literal);
    const edit = literalEdit(literal, values, source);
    if (edit) edits.push(edit);
  }

  if (branches.every((b) => literalOf(b) !== undefined)) return edits;

  const notes = valueNames(expression).map((n) => declarationNote(path, n));
  const sourceNote = notes.length > 0 ? ` Source: ${notes.join('; ')}.` : '';
  const kind = Object.keys(values).some((v) => !Number.isNaN(Number(v)))
    ? 'a literal'
    : 'a string literal';
  const what = isTernary
    ? `${label} has a branch that is not ${kind}, so that branch was not converted.`
    : `${label} is not ${kind}, so it was not converted.`;
  const hint = change.hint ? ` ${change.hint}` : '';
  warn(path.node, `${what} Check its value by hand.${hint}${sourceNote}`);
  return edits;
};

/*
  Type and default rewrites for props that a Gamut attribute passes through.
  `linked` maps each such prop name to the values of the Gamut prop it feeds.
*/
const linkedEdits = (
  j: JSCodeshift,
  root: Collection,
  linked: Map<string, Record<string, string>>,
  source: string
): Edit[] => {
  const edits: Edit[] = [];

  root.find(j.TSPropertySignature).forEach((path) => {
    const key = path.node.key as { type: string; name?: string };
    const values =
      key.type === 'Identifier' && key.name && linked.get(key.name);
    if (!values) return;
    j(path)
      .find(j.TSLiteralType)
      .forEach((literalType) => {
        const literal = literalType.node.literal as unknown;
        if (!isStringLiteral(literal)) return;
        const edit = literalEdit(literalOf(literal)!, values, source);
        if (edit) edits.push(edit);
      });
  });

  root.find(j.AssignmentPattern).forEach((path) => {
    const left = path.node.left as { type: string; name?: string };
    const values =
      left.type === 'Identifier' && left.name && linked.get(left.name);
    if (!values || !isStringLiteral(path.node.right)) return;
    /* Only a destructured prop's default (`{ size = 'normal' }`). */
    const owner = path.parent?.node as
      | { type: string; key?: { name?: string }; value?: unknown }
      | undefined;
    const isProp =
      owner?.type === 'Property' || owner?.type === 'ObjectProperty';
    if (!isProp || owner.value !== path.node || owner.key?.name !== left.name) {
      return;
    }
    const edit = literalEdit(literalOf(path.node.right)!, values, source);
    if (edit) edits.push(edit);
  });

  return edits;
};

/*
  Warns at object-literal properties whose values moved but that no JSX
  attribute carries (`{ key: 'role', justify: 'right' }`). Only files that
  import the named component are checked, but within such a file every
  matching key warns, whether or not it belongs to that component. Nothing
  is rewritten.
*/
const objectPropWarnings = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges,
  warn: Warn
) => {
  const imported = new Set<string>();
  root
    .find(j.ImportDeclaration, { source: { value: config.package } })
    .forEach((path) => {
      for (const spec of path.node.specifiers ?? []) {
        if (spec.type === 'ImportSpecifier')
          imported.add(nameOf(spec.imported));
      }
    });
  for (const rule of config.objectProps ?? []) {
    if (!imported.has(rule.component)) continue;
    const check = (path: ASTPath<any>) => {
      const { key, value, computed } = path.node as {
        key: { type: string; name?: string; value?: unknown };
        value: unknown;
        computed?: boolean;
      };
      if (computed) return;
      const keyName = key.type === 'Identifier' ? key.name : key.value;
      if (keyName !== rule.prop || !isStringLiteral(value)) return;
      if (!hasOwn(rule.values, value.value)) return;
      warn(
        path.node,
        `${rule.where} ${rule.prop} '${value.value}' is now '${
          rule.values[value.value]
        }'. It is inside an object literal, so it was not converted. Update it by hand.`
      );
    };
    root.find(j.ObjectProperty).forEach(check);
    root.find(j.Property).forEach(check);
  }
};

/*
  Warns at numeric style-object values whose scale moved (`{ zIndex: 2 }`),
  in files that import from the package or one of its siblings
  (`@skillsoft/gamut-styles`). Any object literal counts, inside css() or
  styled() or not, matching the lint rules. Nothing is rewritten.
*/
const objectNumberWarnings = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges,
  warn: Warn
) => {
  const rules = config.objectNumbers ?? [];
  if (rules.length === 0) return;
  const importsPackage = root
    .find(j.ImportDeclaration)
    .some((path: ASTPath<any>) =>
      String(path.node.source.value).startsWith(config.package)
    );
  if (!importsPackage) return;

  const check = (path: ASTPath<any>) => {
    const { key, value, computed } = path.node as {
      key: { type: string; name?: string; value?: unknown };
      value: unknown;
      computed?: boolean;
    };
    if (computed) return;
    const keyName = key.type === 'Identifier' ? key.name : key.value;
    const literal = literalOf(value);
    if (typeof keyName !== 'string' || !literal?.numeric) return;
    for (const rule of rules) {
      if (!rule.keys.includes(keyName)) continue;
      const token = hasOwn(rule.known, literal.value)
        ? rule.known[literal.value]
        : undefined;
      warn(
        path.node,
        `style ${keyName}: ${literal.value} was left as a number. ${rule.note(
          literal.value,
          token
        )}`
      );
    }
  };
  root.find(j.ObjectProperty).forEach(check);
  root.find(j.Property).forEach(check);
};

interface Span {
  start: number;
  end: number;
}

const within = (node: Span, spans: Span[]) =>
  spans.some((span) => node.start >= span.start && node.end <= span.end);

// A whole statement, from the start of its line through its newline.
const statementEdit = (node: Span, source: string): Edit => {
  let { start } = node;
  while (start > 0 && /[ \t]/.test(source[start - 1])) start -= 1;
  let { end } = node;
  if (source[end] === '\n') end += 1;
  return { start, end, text: '' };
};

/*
  Names an identifier or a JSX tag reads (`StyledPattern`,
  `<StyledPattern />`) outside the given spans. Object keys and member
  properties count too, so this errs toward keeping a declaration.
*/
const usedOutside = (
  j: JSCodeshift,
  root: Collection,
  name: string,
  spans: Span[]
) =>
  root
    .find(j.Identifier, { name })
    .some((p: ASTPath<any>) => !within(p.node, spans)) ||
  root
    .find(j.JSXIdentifier, { name })
    .some((p: ASTPath<any>) => !within(p.node, spans));

/*
  A dropped attribute that passed a local declaration (`pattern=
  {StyledPattern}`) can leave it unused, which fails lint. When the
  declaration is a top-level, unexported `const X = …` that nothing else
  reads, it is removed, along with the imports only it used. Anything
  else is left for lint to find.
*/
const unusedDeclarationEdits = (
  j: JSCodeshift,
  root: Collection,
  dropped: JSXAttribute[],
  source: string,
  warn: Warn
): Edit[] => {
  const removed: Span[] = dropped.map((attr) => attr as unknown as Span);
  const declarations: { name: string; statement: Span; init: Span }[] = [];
  const names = new Set<string>();
  for (const attr of dropped) {
    const expression = attributeExpression(attr);
    if (expression?.type === 'Identifier' && expression.name) {
      names.add(expression.name);
    }
  }
  if (names.size === 0) return [];

  for (const name of names) {
    root
      .find(j.VariableDeclaration)
      .filter(
        (p: ASTPath<any>) =>
          p.parent?.node.type === 'Program' &&
          p.node.declarations.length === 1 &&
          p.node.declarations[0].id.type === 'Identifier' &&
          p.node.declarations[0].id.name === name &&
          !!p.node.declarations[0].init
      )
      .forEach((p: ASTPath<any>) => {
        if (declarations.some((d) => d.name === name)) return;
        const statement = p.node as Span;
        const id = p.node.declarations[0].id as Span;
        if (usedOutside(j, root, name, [...removed, id])) return;
        declarations.push({
          name,
          statement,
          init: p.node.declarations[0].init as Span,
        });
      });
  }
  const edits = declarations.map(({ name, statement }) => {
    warn(
      statement as Parameters<Warn>[0],
      `${name} was only used by a dropped prop, so it was removed.`
    );
    return statementEdit(statement, source);
  });
  removed.push(...declarations.map((d) => d.statement));

  /*
    Imports that a dropped prop passed (`pattern={CheckerDense}`) or a
    removed declaration read, and that nothing else reads.
  */
  root.find(j.ImportDeclaration).forEach((p: ASTPath<any>) => {
    const declaration = p.node;
    const specifiers: any[] = declaration.specifiers ?? [];
    if (specifiers.length === 0) return;
    const unused = (spec: any) => {
      const local = nameOf(spec.local);
      const reads = root
        .find(j.Identifier, { name: local })
        .filter((r: ASTPath<any>) => !within(r.node, [declaration]));
      const freed =
        names.has(local) ||
        reads.some((r: ASTPath<any>) =>
          declarations.some((d) => within(r.node, [d.init]))
        );
      return freed && !usedOutside(j, root, local, [...removed, declaration]);
    };
    const kept = specifiers.filter((spec) => !unused(spec));
    if (kept.length === specifiers.length) return;
    if (kept.length === 0) {
      edits.push(statementEdit(declaration, source));
      return;
    }
    const text = (spec: Span) => source.slice(spec.start, spec.end);
    const leading = kept.filter((spec) => spec.type !== 'ImportSpecifier');
    const named = kept.filter((spec) => spec.type === 'ImportSpecifier');
    const parts = [
      ...leading.map(text),
      ...(named.length > 0 ? [`{ ${named.map(text).join(', ')} }`] : []),
    ];
    const kind = declaration.importKind === 'type' ? 'type ' : '';
    edits.push({
      start: declaration.start,
      end: declaration.source.end,
      text: `import ${kind}${parts.join(', ')} from ${text(
        declaration.source
      )}`,
    });
  });
  return edits;
};

export const propValues: SpliceMigration = {
  name: 'prop-values',
  kind: 'splice',
  description:
    'Rename, replace or drop props and convert their literal values on Gamut components, as set in the preset manifest.',
  edits({ j, root, source, manifest, warn }) {
    const config = manifest.componentProps;
    if (!config) return [];

    const locals = componentLocals(j, root, config);
    objectPropWarnings(j, root, config, warn);
    objectNumberWarnings(j, root, config, warn);
    if (locals.size === 0) return [];

    const edits: Edit[] = [];
    const dropped: JSXAttribute[] = [];
    const linked = new Map<string, Record<string, string>>();
    root
      .find(j.JSXOpeningElement)
      .forEach((path: ASTPath<JSXOpeningElement>) => {
        const element = path.node;
        if (element.name.type !== 'JSXIdentifier') return;
        const component = locals.get(element.name.name);
        if (!component) return;

        const props = propsFor(config, component);
        for (const attr of element.attributes ?? []) {
          if (
            attr.type !== 'JSXAttribute' ||
            attr.name.type !== 'JSXIdentifier'
          ) {
            continue;
          }
          const prop = attr.name.name;
          if (!hasOwn(props, prop)) continue;
          const change = props[prop];
          edits.push(
            ...attributeEdits(attr, change, component, {
              source,
              warn,
              path,
              dropped,
            })
          );

          const expression = attributeExpression(attr);
          if (
            change.values &&
            expression &&
            valueNames(expression).includes(prop) &&
            !linked.has(prop)
          ) {
            linked.set(prop, change.values);
          }
        }
      });

    edits.push(...linkedEdits(j, root, linked, source));
    edits.push(...unusedDeclarationEdits(j, root, dropped, source, warn));
    return edits;
  },
};

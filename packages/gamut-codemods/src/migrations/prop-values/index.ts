import fs from 'node:fs';
import nodePath from 'node:path';

import type {
  ASTPath,
  Collection,
  JSCodeshift,
  JSXAttribute,
  JSXOpeningElement,
} from 'jscodeshift';

import type { ComponentPropChanges, PropChange } from '../../lib/manifest';
import {
  isStringLiteral,
  nameOf,
  type StringNode,
} from '../../lib/module-strings';
import type { Edit, SpliceMigration, Warn } from '../../lib/types';
import { aliasBases, loadTypeScript } from './aliases';

/* A loosely typed AST node, for the checks that read its fields. */
type Node = { type: string; [key: string]: any };

/*
  Renames props and rewrites their string values on specific Gamut
  components, from the manifest's componentProps table. The same prop name
  takes different old values on different components (Input's `size` had
  `base`, Button's had `normal`), so a rule only applies to the
  components it names.

  Components are matched through their imports from the package in the
  table, so aliases work (`import { FillButton as Btn }`) and a local
  component with the same name is left alone.

  Only string literals are rewritten: as `prop="old"` or `prop={'old'}`, in
  either branch of a ternary (`prop={cond ? 'old' : 'other'}`), and in the
  type of a prop that a Gamut attribute passes through (`size?: 'small' |
  'normal'`, with `size = 'normal'` as its default). The type rewrite only
  applies when the file passes a prop of that name to a Gamut component.
  Any other expression for a prop that has values to convert is left alone
  with a warning, which names where the expression's values are declared.

  Idempotent: the new values aren't keys in any table, and a renamed prop
  is no longer matched under its old name.
*/

const hasOwn = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key);

/*
  The identifier an alias wraps: `styled(X)`, `styled(X)\`…\``, `styled(X)({…})`
  or `X as …`. Anything else gives none.
*/
const wrappedName = (node: any): string | undefined => {
  if (!node) return undefined;
  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression') {
    return node.expression?.type === 'Identifier'
      ? node.expression.name
      : undefined;
  }
  if (node.type === 'TaggedTemplateExpression') return wrappedName(node.tag);
  if (node.type === 'CallExpression') {
    if (node.callee?.type === 'Identifier' && node.callee.name === 'styled') {
      const [arg] = node.arguments ?? [];
      return arg?.type === 'Identifier' ? arg.name : undefined;
    }
    return wrappedName(node.callee);
  }
  return undefined;
};

/*
  Local binding name -> the component it imports, for the table's components.
  A `const X = styled(Component)…` or `const X = Component as …` in the same
  file is the same component under its new name. An alias that's exported
  isn't followed into the files that import it, so that gets a warning.
*/
const componentLocals = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges,
  warn: Warn
) => {
  const locals = new Map<string, string>();
  root
    .find(j.ImportDeclaration, { source: { value: config.package } })
    .forEach((path) => {
      for (const spec of path.node.specifiers ?? []) {
        if (spec.type !== 'ImportSpecifier') continue;
        const imported = nameOf(spec.imported);
        if (!hasOwn(config.components, imported)) continue;
        locals.set(nameOf(spec.local ?? spec.imported), imported);
      }
    });
  root.find(j.VariableDeclarator).forEach((path) => {
    const node = path.node as any;
    const wrapped = wrappedName(node.init);
    const component = wrapped && locals.get(wrapped);
    if (node.id?.type !== 'Identifier' || !component) return;
    locals.set(node.id.name, component);
    /* The declarator sits in a VariableDeclaration, which may be exported. */
    if (path.parent?.parent?.node?.type === 'ExportNamedDeclaration') {
      warn(
        node,
        `${node.id.name} wraps ${component} and is exported. Files that import it are checked for its old values.`
      );
    }
  });
  return locals;
};

/* The comment a warning leaves for a person, found by the leftovers report. */
export const MARK = 'prop-values:';

/*
  The marker for a warning at `at`, unless an earlier run left one there. It
  goes before the node, so the node's own edits still apply to its text.
*/
const markEdit = (source: string, at: number, message: string): Edit[] => {
  const before = source.slice(0, at).trimEnd();
  const open = before.lastIndexOf('/*');
  if (before.endsWith('*/') && open !== -1) {
    if (before.slice(open).includes(MARK)) return [];
  }
  return [
    {
      start: at,
      end: at,
      text: `/* ${MARK} ${message.replace(/\*\//g, '* /')} */ `,
    },
  ];
};

const SCRIPT_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js'];

/* The script file at `base`, or the index file in it. Stylesheets are not script files. */
const resolveFile = (base: string): string | undefined => {
  const candidates = [
    base,
    ...SCRIPT_EXTENSIONS.map((ext) => `${base}${ext}`),
    ...SCRIPT_EXTENSIONS.map((ext) => nodePath.join(base, `index${ext}`)),
  ];
  return candidates.find(
    (c) =>
      SCRIPT_EXTENSIONS.includes(nodePath.extname(c)) &&
      fs.existsSync(c) &&
      fs.statSync(c).isFile()
  );
};

/*
  The script file an import names: a relative path, or a path alias from the
  governing tsconfig. Anything else (a package, a stylesheet) gives none.
*/
const resolveImport = (from: string, spec: string): string | undefined => {
  if (spec.startsWith('.')) {
    return resolveFile(nodePath.resolve(nodePath.dirname(from), spec));
  }
  for (const base of aliasBases(from, spec)) {
    const file = resolveFile(base);
    if (file) return file;
  }
  return undefined;
};

/* Parses an imported file, or returns undefined if it can't be read or parsed. */
const parseImport = (j: JSCodeshift, file: string) => {
  try {
    return j(fs.readFileSync(file, 'utf8'));
  } catch {
    return undefined;
  }
};

/*
  A function component's props that it hands straight to a Gamut prop:
  `({ inputSize = \'sm\' }) => <DatePicker inputSize={inputSize} />` forwards
  `inputSize` to DatePicker's `inputSize`. Keyed by the outer prop name.
*/
type Forwarded = Map<string, { component: string; prop: string }>;

const isFunction = (node: any) =>
  !!node &&
  (node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression' ||
    node.type === 'FunctionDeclaration');

/* The functions a file exports, by export name ('default' for the default export). */
const exportedFunctions = (j: JSCodeshift, target: Collection) => {
  const named = new Map<string, any>();
  target.find(j.FunctionDeclaration).forEach((path) => {
    const { id } = path.node;
    if (id?.type === 'Identifier') named.set(id.name, path.node);
  });
  target.find(j.VariableDeclarator).forEach((path) => {
    const node = path.node as any;
    if (node.id?.type === 'Identifier' && isFunction(node.init)) {
      named.set(node.id.name, node.init);
    }
  });
  const out = new Map<string, any>();
  target.find(j.ExportNamedDeclaration).forEach((exp) => {
    const d = exp.node.declaration as any;
    if (d?.type === 'FunctionDeclaration' && d.id) out.set(d.id.name, d);
    if (d?.type === 'VariableDeclaration') {
      for (const v of d.declarations ?? []) {
        if (v.id?.type === 'Identifier' && isFunction(v.init)) {
          out.set(v.id.name, v.init);
        }
      }
    }
  });
  target.find(j.ExportDefaultDeclaration).forEach((exp) => {
    const d = exp.node.declaration as any;
    if (isFunction(d)) out.set('default', d);
    else if (d?.type === 'Identifier' && named.has(d.name)) {
      out.set('default', named.get(d.name));
    }
  });
  return out;
};

/* The Gamut props a function's own props reach unchanged. */
const forwardedBy = (
  j: JSCodeshift,
  fn: any,
  targetLocals: Map<string, string>,
  config: ComponentPropChanges
): Forwarded => {
  const forwarded: Forwarded = new Map();
  const first = fn.params?.[0];
  if (first?.type !== 'ObjectPattern') return forwarded;
  const outerOf = new Map<string, string>();
  for (const prop of first.properties ?? []) {
    if (prop.type !== 'ObjectProperty' || prop.key?.type !== 'Identifier') {
      continue;
    }
    const value =
      prop.value?.type === 'AssignmentPattern' ? prop.value.left : prop.value;
    if (value?.type === 'Identifier') outerOf.set(value.name, prop.key.name);
  }
  if (outerOf.size === 0) return forwarded;
  j(fn)
    .find(j.JSXOpeningElement)
    .forEach((path) => {
      const element = path.node;
      if (element.name.type !== 'JSXIdentifier') return;
      const component = targetLocals.get(element.name.name);
      if (!component) return;
      const props = config.components[component] ?? {};
      for (const attr of element.attributes ?? []) {
        if (
          attr.type !== 'JSXAttribute' ||
          attr.name.type !== 'JSXIdentifier'
        ) {
          continue;
        }
        const value = attr.value as any;
        if (value?.type !== 'JSXExpressionContainer') continue;
        if (value.expression?.type !== 'Identifier') continue;
        const outer = outerOf.get(value.expression.name);
        if (!outer || !hasOwn(props, attr.name.name)) continue;
        forwarded.set(outer, { component, prop: attr.name.name });
      }
    });
  return forwarded;
};

/*
  Local names this file imports that are exported wrappers of a table
  component in another file: `export const AccessibleStrokeButton =
  styled(StrokeButton)…` makes `<AccessibleStrokeButton size="small">` a
  call to StrokeButton with an old value. Those are warned, not converted:
  the wrapper may not pass the prop through.

  Imported forwarders (see `Forwarded`) are returned too: their values are
  converted at the call site, since they pass them on unchanged.
*/
const importedWrappers = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges,
  filePath: string | undefined
) => {
  const wrappers = new Map<string, { wrapper: string; component: string }>();
  const forwarders = new Map<string, Forwarded>();
  if (!filePath) return { wrappers, forwarders };
  root.find(j.ImportDeclaration).forEach((decl) => {
    const spec = decl.node.source.value;
    if (typeof spec !== 'string') return;
    const file = resolveImport(filePath, spec);
    if (!file) return;
    const target = parseImport(j, file);
    if (!target) return;
    const targetLocals = componentLocals(j, target, config, () => {});

    /* Exported name -> the table component it wraps, for styled() aliases. */
    const exported = new Map<string, string>();
    target.find(j.ExportNamedDeclaration).forEach((exp) => {
      const declaration = exp.node.declaration as
        | { type: string; declarations?: { id?: { name?: string } }[] }
        | null
        | undefined;
      if (declaration?.type !== 'VariableDeclaration') return;
      for (const d of declaration.declarations ?? []) {
        const component = d.id?.name && targetLocals.get(d.id.name);
        if (d.id?.name && component) exported.set(d.id.name, component);
      }
    });
    target.find(j.ExportDefaultDeclaration).forEach((exp) => {
      const d = exp.node.declaration as any;
      const component =
        d?.type === 'Identifier' ? targetLocals.get(d.name) : wrappedName(d);
      if (component) exported.set('default', component);
    });

    const forwardingFns = exportedFunctions(j, target);
    const forwardedOf = new Map<string, Forwarded>();
    for (const [name, fn] of forwardingFns) {
      const forwarded = forwardedBy(j, fn, targetLocals, config);
      if (forwarded.size > 0) forwardedOf.set(name, forwarded);
    }

    for (const specifier of decl.node.specifiers ?? []) {
      let exportName: string | undefined;
      if (specifier.type === 'ImportDefaultSpecifier') exportName = 'default';
      else if (specifier.type === 'ImportSpecifier') {
        exportName = nameOf(specifier.imported);
      }
      if (!exportName) continue;
      const local = specifier.local ? nameOf(specifier.local) : exportName;
      const forwarded = forwardedOf.get(exportName);
      if (forwarded) {
        forwarders.set(local, forwarded);
        continue;
      }
      const component = exported.get(exportName);
      if (component) {
        wrappers.set(local, { wrapper: local, component });
      }
    }
  });
  return { wrappers, forwarders };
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

/* The old values a declaration's initializer sets: its string literal, or the literal branches of a ternary. */
const declaredOld = (
  node: unknown,
  values: Record<string, string>
): string[] => {
  const n = node as
    | { type?: string; consequent?: unknown; alternate?: unknown }
    | undefined;
  if (!n) return [];
  if (isStringLiteral(n)) return hasOwn(values, n.value) ? [n.value] : [];
  if (n.type === 'ConditionalExpression') {
    return [
      ...declaredOld(n.consequent, values),
      ...declaredOld(n.alternate, values),
    ];
  }
  return [];
};

/* Where a value's identifier was declared, so the warning says where to look, and which old values it holds. */
const declarationNote = (
  path: ASTPath,
  name: string,
  values: Record<string, string>
) => {
  const binding = path.scope?.lookup(name)?.getBindings()[name]?.[0];
  if (!binding) return `${name} is not declared in this file`;
  if (binding.parent?.node.type.startsWith('Import')) {
    return `${name} is imported`;
  }
  const { loc } = binding.node as {
    loc?: { start: { line: number } } | null;
  };
  const where = loc
    ? `${name} is declared at line ${loc.start.line}`
    : `${name} is declared in this file`;
  const init = (binding.parent?.node as { init?: unknown } | undefined)?.init;
  const old = [...new Set(declaredOld(init, values))];
  return old.length > 0
    ? `${where} with old values ${old.map((v) => `'${v}'`).join(', ')}`
    : where;
};

interface Context {
  source: string;
  warn: Warn;
  path: ASTPath<JSXOpeningElement>;
  /* The members of each object type in the file, by type or interface name. */
  members: Map<string, any[]>;
}

/* The new text for a literal, keeping the source's quote style. */
const literalEdit = (
  literal: StringNode,
  values: Record<string, string>,
  source: string
): Edit | undefined => {
  if (!hasOwn(values, literal.value)) return undefined;
  const quote = source[literal.start];
  return {
    start: literal.start,
    end: literal.end,
    text: `${quote}${values[literal.value]}${quote}`,
  };
};

/* Whether a type is a string literal, or a union holding one. */
const holdsStringLiteral = (type: any): boolean => {
  if (!type) return false;
  if (type.type === 'TSLiteralType') return isStringLiteral(type.literal);
  if (type.type === 'TSUnionType') return type.types.some(holdsStringLiteral);
  return false;
};

/*
  Whether a name's own declaration sets a string literal for it: its default
  in the destructuring (`{ size = 'small' }`), or a string literal in the type
  of the parameter it's destructured from. Such a prop is converted where it is
  declared, so a warning at its use would be false. Other bindings don't count.
*/
const declaredLiteral = (
  path: ASTPath<any>,
  name: string,
  members: Map<string, any[]>
): boolean => {
  const binding = path.scope?.lookup(name)?.getBindings()[name]?.[0];
  if (!binding) return false;
  const chain: any[] = [];
  for (let at: any = binding; at; at = at.parent) chain.push(at.node);
  const fnAt = chain.findIndex((n) => isFunction(n));
  if (fnAt === -1) return false;
  const param = chain[fnAt].params?.[0];
  const above = chain.slice(0, fnAt);
  if (!param || !above.includes(param)) return false;
  const isDefault = above.some(
    (n) =>
      n?.type === 'AssignmentPattern' &&
      n.left?.type === 'Identifier' &&
      n.left.name === name &&
      isStringLiteral(n.right)
  );
  if (isDefault) return true;
  const annotation = param.typeAnnotation?.typeAnnotation;
  const props =
    annotation?.type === 'TSTypeLiteral'
      ? annotation.members
      : annotation?.type === 'TSTypeReference' &&
        annotation.typeName?.type === 'Identifier'
      ? members.get(annotation.typeName.name)
      : undefined;
  return (props ?? []).some(
    (m: any) =>
      m.type === 'TSPropertySignature' &&
      m.key?.type === 'Identifier' &&
      m.key.name === name &&
      holdsStringLiteral(m.typeAnnotation?.typeAnnotation)
  );
};

const attributeEdits = (
  attr: JSXAttribute,
  change: PropChange,
  component: string,
  { source, warn, path, members }: Context
): Edit[] => {
  const edits: Edit[] = [];
  const name = attr.name as unknown as {
    name: string;
    start: number;
    end: number;
  };
  if (change.rename) {
    edits.push({ start: name.start, end: name.end, text: change.rename });
  }

  const { values } = change;
  if (!values || !attr.value) return edits;

  if (isStringLiteral(attr.value)) {
    const edit = literalEdit(attr.value, values, source);
    return edit ? [...edits, edit] : edits;
  }
  if (attr.value.type !== 'JSXExpressionContainer') return edits;

  const expression = attributeExpression(attr);
  if (!expression) return edits;
  const isTernary = expression.type === 'ConditionalExpression';
  const branches: unknown[] = isTernary
    ? [expression.consequent, expression.alternate]
    : [expression];

  for (const branch of branches) {
    if (isStringLiteral(branch)) {
      const edit = literalEdit(branch, values, source);
      if (edit) edits.push(edit);
    }
  }

  if (branches.every(isStringLiteral)) return edits;

  const notes = valueNames(expression).map((n) =>
    declarationNote(path, n, values)
  );
  const sourceNote = notes.length > 0 ? ` Source: ${notes.join('; ')}.` : '';
  const what = isTernary
    ? `${component} ${name.name} has a branch that is not a string literal, so that branch was not converted.`
    : `${component} ${name.name} is not a string literal, so it was not converted.`;
  /* A prop declared with a string literal is converted where it's declared. */
  const names = valueNames(expression);
  if (
    names.length > 0 &&
    names.every((n) => declaredLiteral(path, n, members))
  ) {
    return edits;
  }
  warn(path.node, `${what} Check its value by hand.${sourceNote}`);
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
) => {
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
        const edit = literalEdit(literal, values, source);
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
    const edit = literalEdit(path.node.right, values, source);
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

/* The old values a prop takes, across every component that has a change for it. */
const valuesOf = (config: ComponentPropChanges, prop: string) => {
  const values: Record<string, string> = {};
  for (const props of Object.values(config.components)) {
    if (hasOwn(props, prop)) Object.assign(values, props[prop].values ?? {});
  }
  return values;
};

/*
  The three places the rewrite can't reach, which the handoff names:

  - A prop type that reaches a Gamut component through a spread
    (`size?: 'small' | …` with `{...buttonStyleProps}`). Nothing links it to
    an attribute, so it is warned at the declaration.
  - A string default typed with an indexed Gamut prop type
    (`defaultPosition = 'bottom-right'`, typed `PopoverContainerProps['alignment']`).
    The default takes the new value, since the type is already the new one.
  - A template literal that builds an old value (`` `top-${side}` ``). Which
    values it can produce depends on the variable, so it is warned.
*/
const unconvertedValues = (
  j: JSCodeshift,
  root: Collection,
  config: ComponentPropChanges,
  locals: Map<string, string>,
  linked: Map<string, Record<string, string>>,
  warn: Warn,
  source: string
): Edit[] => {
  const edits: Edit[] = [];

  const spreads = root.find(j.JSXOpeningElement).some((path) => {
    const { name } = path.node;
    return (
      name.type === 'JSXIdentifier' &&
      locals.has(name.name) &&
      (path.node.attributes ?? []).some((a) => a.type === 'JSXSpreadAttribute')
    );
  });
  if (spreads) {
    /* Set once a declaration is warned: the elements below are marked only then. */
    let declarationWarned = false;
    root.find(j.TSPropertySignature).forEach((path) => {
      const key = path.node.key as { type: string; name?: string };
      if (key.type !== 'Identifier' || !key.name) return;
      /* linkedEdits has already rewritten this prop's type and default. */
      if (linked.has(key.name)) return;
      const values = valuesOf(config, key.name);
      const old: string[] = [];
      j(path)
        .find(j.TSLiteralType)
        .forEach((literalType) => {
          const literal = literalType.node.literal as unknown;
          if (isStringLiteral(literal) && hasOwn(values, literal.value)) {
            old.push(literal.value);
          }
        });
      if (old.length === 0) return;
      warn(
        path.node as any,
        `${key.name} is typed with old values (${old
          .map((v) => `'${v}'`)
          .join(
            ', '
          )}), and it reaches a Gamut component through a spread, so it was not converted. Change the type by hand.`
      );
      declarationWarned = true;
    });

    /*
      Each Gamut element that takes a spread is marked where TypeScript reports
      its conflict: at a `size` it sets itself, otherwise at the element.
    */
    if (declarationWarned)
      root.find(j.JSXOpeningElement).forEach((path) => {
        const element = path.node as any;
        if (element.name?.type !== 'JSXIdentifier') return;
        if (!locals.has(element.name.name)) return;
        const attrs = (element.attributes ?? []) as any[];
        if (!attrs.some((a) => a.type === 'JSXSpreadAttribute')) return;
        const size = attrs.find(
          (a) =>
            a.type === 'JSXAttribute' &&
            a.name?.type === 'JSXIdentifier' &&
            a.name.name === 'size'
        );
        const { name } = element.name;
        warn(
          size ?? element,
          size
            ? `<${name}> sets size and also takes a spread, and the spread's size is typed with old values. Check this line by hand.`
            : `<${name}> takes its props through a spread, and the spread's size is typed with old values. Check this element by hand.`
        );
      });
  }

  root.find(j.AssignmentPattern).forEach((path) => {
    const left = path.node.left as { type: string; name?: string };
    if (left.type !== 'Identifier' || !left.name) return;
    if (!isStringLiteral(path.node.right)) return;
    const owner = path.parent?.node as
      | { type: string; key?: { name?: string }; value?: unknown }
      | undefined;
    if (owner?.type !== 'Property' && owner?.type !== 'ObjectProperty') {
      return;
    }
    if (owner.value !== path.node) return;
    /* The prop it is destructured from, with the type it is declared with. */
    const declared = root
      .find(j.TSPropertySignature, { key: { name: left.name } })
      .nodes()
      .map((sig) => sig.typeAnnotation?.typeAnnotation as Node | undefined)
      .find(
        (t) =>
          t?.type === 'TSIndexedAccessType' &&
          t.objectType?.typeName?.name?.endsWith('Props')
      );
    const indexType = declared?.indexType;
    if (
      indexType?.type !== 'TSLiteralType' ||
      !isStringLiteral(indexType.literal)
    ) {
      return;
    }
    const edit = literalEdit(
      path.node.right,
      valuesOf(config, indexType.literal.value),
      source
    );
    if (edit) edits.push(edit);
  });

  /* Old corner values, the only old values with a dash in them. */
  const dashed = new Set<string>();
  for (const props of Object.values(config.components)) {
    for (const change of Object.values(props)) {
      for (const k of Object.keys(change.values ?? {})) {
        if (k.includes('-')) dashed.add(k);
      }
    }
  }
  root.find(j.TemplateLiteral).forEach((path) => {
    const { quasis, expressions } = path.node as unknown as {
      quasis: { value: { cooked: string } }[];
      expressions: unknown[];
    };
    if (expressions.length !== 1 || quasis.length !== 2) return;
    const [before, after] = quasis.map((q) => q.value.cooked);
    if (!before && !after) return;
    const matches = [...dashed].filter(
      (k) =>
        k.startsWith(before) &&
        k.endsWith(after) &&
        k.length > before.length + after.length
    );
    if (matches.length === 0) return;
    const node = path.node as { start?: number | null; end?: number | null };
    const template = source.slice(node.start ?? 0, node.end ?? 0);
    warn(
      path.node as any,
      `${template} builds old alignment values (${matches
        .map((m) => `'${m}'`)
        .join(
          ', '
        )}), so it was not converted. Check which ones it can produce, then update it by hand.`
    );
  });

  return edits;
};

/* A call of an imported wrapper with an old value: warned, since the wrapper may not pass it on. */
const warnWrapperCall = (
  element: JSXOpeningElement,
  wrapped: { wrapper: string; component: string },
  warn: Warn,
  config: ComponentPropChanges
) => {
  const props = config.components[wrapped.component] ?? {};
  for (const attr of element.attributes ?? []) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') {
      continue;
    }
    const prop = attr.name.name;
    if (!hasOwn(props, prop) || !isStringLiteral(attr.value)) continue;
    const values = props[prop].values ?? {};
    if (!hasOwn(values, attr.value.value)) continue;
    warn(
      attr,
      `${wrapped.wrapper} wraps ${wrapped.component}, and its ${prop} '${
        attr.value.value
      }' is now '${
        values[attr.value.value]
      }'. The call was not converted, so set it by hand.`
    );
  }
};

/*
  Attributes of a forwarder: converted like the Gamut prop each one feeds,
  under the forwarder's own prop name. A rename of the Gamut prop doesn't
  apply, since the forwarder keeps its name.
*/
const forwardedEdits = (
  element: JSXOpeningElement,
  forwarded: Forwarded,
  config: ComponentPropChanges,
  source: string,
  warn: Warn,
  path: ASTPath<JSXOpeningElement>,
  members: Map<string, any[]>
): Edit[] => {
  const name = element.name.type === 'JSXIdentifier' ? element.name.name : '';
  const edits: Edit[] = [];
  for (const attr of element.attributes ?? []) {
    if (attr.type !== 'JSXAttribute' || attr.name.type !== 'JSXIdentifier') {
      continue;
    }
    const target = forwarded.get(attr.name.name);
    if (!target) continue;
    const change = config.components[target.component]?.[target.prop];
    if (!change?.values) continue;
    edits.push(
      ...attributeEdits(attr, { values: change.values }, name, {
        source,
        warn,
        path,
        members,
      })
    );
  }
  return edits;
};

export const propValues: SpliceMigration = {
  name: 'prop-values',
  kind: 'splice',
  description:
    'Rename props and convert their string values on Gamut components, as set in the preset manifest: size values, Select sizeVariant, and left/right alignment values.',
  edits({ j, root, source, manifest, warn, filePath }) {
    const config = manifest.componentProps;
    if (!config) return [];

    const locals = componentLocals(j, root, config, warn);
    const { wrappers, forwarders } = importedWrappers(
      j,
      root,
      config,
      filePath
    );

    /*
      A warning also leaves a marker at its node, for the leftovers report.
      Markers go last, so a rewrite at the same offset applies first.
    */
    const marks: Edit[] = [];
    const flag: Warn = (node, message) => {
      warn(node, message);
      const at = (node as { start?: number | null }).start;
      if (typeof at === 'number') marks.push(...markEdit(source, at, message));
    };
    objectPropWarnings(j, root, config, flag);
    if (filePath && !loadTypeScript(filePath)) {
      /* Without TypeScript the file's #-prefixed imports can't be followed. */
      const alias = root
        .find(j.ImportDeclaration)
        .filter((d) => {
          const spec = d.node.source.value;
          return typeof spec === 'string' && spec.startsWith('#');
        })
        .paths()[0];
      if (alias) {
        flag(
          alias.node,
          'Path aliases (#…) in this file were not followed, because TypeScript could not be loaded for the project. Check the imports from them by hand.'
        );
      }
    }

    const edits: Edit[] = [];
    const linked = new Map<string, Record<string, string>>();
    const members = new Map<string, any[]>();
    root.find(j.TSTypeAliasDeclaration).forEach((path) => {
      const node = path.node as any;
      if (node.typeAnnotation?.type === 'TSTypeLiteral') {
        members.set(node.id.name, node.typeAnnotation.members);
      }
    });
    root.find(j.TSInterfaceDeclaration).forEach((path) => {
      const node = path.node as any;
      members.set(node.id.name, node.body.body);
    });
    root
      .find(j.JSXOpeningElement)
      .forEach((path: ASTPath<JSXOpeningElement>) => {
        const element = path.node;
        if (element.name.type !== 'JSXIdentifier') return;
        const component = locals.get(element.name.name);
        const wrapped = wrappers.get(element.name.name);
        const forwarded = forwarders.get(element.name.name);
        if (forwarded && !component) {
          edits.push(
            ...forwardedEdits(
              element,
              forwarded,
              config,
              source,
              flag,
              path,
              members
            )
          );
          return;
        }
        if (wrapped && !component) {
          warnWrapperCall(element, wrapped, flag, config);
          return;
        }
        if (!component) return;

        const props = config.components[component];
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
              warn: flag,
              path,
              members,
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
    /* A prop whose declaration linkedEdits rewrote is already converted there. */
    edits.push(
      ...unconvertedValues(j, root, config, locals, linked, flag, source)
    );
    return [...edits, ...marks];
  },
};

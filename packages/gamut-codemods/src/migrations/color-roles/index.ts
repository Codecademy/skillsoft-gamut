import type { Edit, SpliceMigration } from '../../lib/types';
import {
  cssPropertyBefore,
  paletteDefault,
} from '../../presets/color-roles/decisions';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';
import { isAutomatic } from '../../presets/color-roles/manifest';
import {
  commentText,
  describe,
  findOldVars,
  MARK,
  markedBefore,
  mentionsOldVar,
  paletteComment,
  paletteMessage,
  staleMark,
} from './cssVars';

/*
  Today's Gamut color names → roles, wherever a color name sits:

  - a color prop in JSX (`bg="background-primary"`) or in a style object
    (`css`, `variant`, `states`, plain objects), including the branches of a
    ternary or `&&`, and responsive objects and arrays;
  - `theme.colors.text` / `theme.colors['text-disabled']`, also through
    `props.theme`, `useTheme()`, a variable holding `theme.colors`, or
    `colors` destructured from the theme (`({ theme: { colors } }) =>`);
  - keys destructured from `theme.colors` (`const { text } = theme.colors`);
  - `themed('colors.primary')`;
  - `var(--color-text)` inside a string or template literal, which becomes
    `var(--color-text-default)` (stylesheets are the
    color-roles-stylesheets migration);
  - Card's `variant`, onto design's `default` and `brand`.

  Rename and merge rows are applied. Split, retire and pending rows need a
  person: the name stays (so it still fails the type check) and a
  `/* color-roles: … *\/` comment with design's rule goes in front of it.
  Old palette names (navy, hyper-500) take a default from decisions.ts when
  their use is known: the prop, or for a lookup or CSS variable the CSS
  property or style key it is the value of. Otherwise they get a comment
  like the manual rows. Names built at runtime (`${variant}-hover`) only
  warn. Anything outside those positions, like a name in a const that's
  passed to `bg` later, isn't seen.
*/

/*
  Card's variants are design's two: white, beige and navy
  become `default`; yellow and hyper become `brand`.
*/
const CARD_VARIANTS: Record<string, string> = {
  white: 'default',
  beige: 'default',
  navy: 'default',
  yellow: 'brand',
  hyper: 'brand',
};

const NAVY_CARD = `/* ${MARK} Card's 'navy' variant becomes 'default' (surface-raised), which renders light. If this card should stay dark, wrap it in <ColorMode mode="dark">. */ `;

const GAMUT = /(^|\/)gamut$/;

/* Babel AST nodes, loosely: positions plus whatever the type carries. */
interface Node {
  type: string;
  start: number;
  end: number;
  loc?: { start: { line: number } } | null;
  [key: string]: any;
}

const isString = (n: Node | null | undefined): n is Node & { value: string } =>
  !!n &&
  (n.type === 'StringLiteral' ||
    (n.type === 'Literal' && typeof n.value === 'string'));

const keyName = (prop: Node): string | undefined => {
  if (prop.computed) return undefined;
  const { key } = prop;
  if (key?.type === 'Identifier') return key.name;
  if (isString(key)) return key.value;
  return undefined;
};

const isMember = (n: Node | null | undefined): n is Node =>
  !!n &&
  (n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression');

/* `theme`, `<anything>.theme`, or `useTheme()`. */
const isTheme = (n: Node | null | undefined) =>
  !!n &&
  ((n.type === 'Identifier' && n.name === 'theme') ||
    (isMember(n) && !n.computed && n.property?.name === 'theme') ||
    ((n.type === 'CallExpression' || n.type === 'OptionalCallExpression') &&
      n.callee?.type === 'Identifier' &&
      n.callee.name === 'useTheme'));

/* `<a theme>.colors`. */
const isThemeColors = (n: Node | null | undefined) =>
  isMember(n) &&
  !n.computed &&
  n.property?.name === 'colors' &&
  isTheme(n.object);

/* Path-like: the jscodeshift NodePath fields used here. */
interface Path {
  node: unknown;
  parent?: Path | null;
  scope?: { lookup(name: string): unknown } | null;
}

/*
  The prop, style key or CSS property a color expression is the value of:
  `bg={…}`, `{ backgroundColor: … }`, or `background-color: ${…}` in a
  template. It passes through arrow bodies, ternary branches, `&&` / `||`
  and type casts; anything else (a call like `rgba(…)`, a nested template)
  means the use isn't known.
*/
const propertyOf = (path: Path): string | undefined => {
  let child = path.node;
  let { parent } = path;
  while (parent) {
    const n = parent.node as Node;
    switch (n.type) {
      case 'ConditionalExpression':
        if (child === n.test) return undefined;
        break;
      case 'ArrowFunctionExpression':
        if (child !== n.body) return undefined;
        break;
      case 'LogicalExpression':
      case 'ParenthesizedExpression':
      case 'TSAsExpression':
      case 'TSSatisfiesExpression':
      case 'TSNonNullExpression':
        break;
      case 'TemplateLiteral': {
        const i = n.expressions.indexOf(child);
        if (i === -1) return undefined;
        return cssPropertyBefore(
          n.quasis
            .slice(0, i + 1)
            .map((q: Node) => q.value.raw)
            .join('0')
        );
      }
      case 'ObjectProperty':
      case 'Property':
        return child === n.value ? keyName(n) : undefined;
      case 'JSXExpressionContainer': {
        const attr = parent.parent?.node as Node | undefined;
        return attr?.type === 'JSXAttribute' &&
          attr.name?.type === 'JSXIdentifier'
          ? attr.name.name
          : undefined;
      }
      default:
        return undefined;
    }
    child = n;
    ({ parent } = parent);
  }
  return undefined;
};

/* "a theme.colors lookup for `color`", or without the tail when unknown. */
const usedFor = (what: string, property: string | undefined) =>
  property ? `${what} for \`${property}\`` : what;

export const colorRoles: SpliceMigration<ColorRolesManifest> = {
  name: 'color-roles',
  kind: 'splice',
  description:
    'Rename Gamut color names to roles; mark splits, retirements and pending names with design’s rule.',
  edits({ j, root, source, manifest, warn, note }) {
    const props = new Set(manifest.colorProps);
    const palette = new Set(manifest.oldPalette);
    const edits: Edit[] = [];
    const seen = new Set<number>();

    const marked = (at: number) => markedBefore(source, at);

    /* Drop an earlier run's comment for `name` at `at`, once. */
    const unmarked = new Set<number>();
    const unmark = (at: number, name: string) => {
      const stale = staleMark(source, at, name);
      if (!stale || unmarked.has(stale.start)) return;
      unmarked.add(stale.start);
      edits.push({ ...stale, text: '' });
    };

    const mark = (at: number, name: string) => {
      const alias = manifest.aliases[name];
      if (!marked(at)) {
        edits.push({
          start: at,
          end: at,
          text: commentText(name, alias),
        });
      }
    };

    /*
      One color name. `replace` swaps it for a role; `markAt` is where a
      comment can go (in front of a JSX attribute, not inside it); `where`
      says what the name is used as, for the palette message.
    */
    const visit = (
      node: Node,
      name: string,
      replace: (role: string) => Edit,
      markAt: number,
      where: string
    ) => {
      if (seen.has(node.start)) return;
      seen.add(node.start);
      const alias = manifest.aliases[name];
      if (alias) {
        if (isAutomatic(alias)) {
          edits.push(replace(alias.to[0]));
          unmark(markAt, name);
        } else {
          mark(markAt, name);
          warn(node, describe(name, alias));
          note('color-roles:manual');
        }
      } else if (palette.has(name)) {
        const role = paletteDefault(name, where);
        if (role) {
          edits.push(replace(role));
          unmark(markAt, name);
          note('color-roles:palette-default');
          return;
        }
        if (!marked(markAt)) {
          edits.push({
            start: markAt,
            end: markAt,
            text: paletteComment(name, where),
          });
        }
        warn(node, paletteMessage(name, where));
        note('color-roles:palette');
      }
    };

    const visitString = (lit: Node, markAt: number, where: string) =>
      visit(
        lit,
        lit.value,
        (role) => ({ start: lit.start + 1, end: lit.end - 1, text: role }),
        markAt,
        where
      );

    /* Every string a color-valued expression can produce. */
    const collect = (
      expr: Node | null | undefined,
      where: string,
      markAt?: number
    ) => {
      if (!expr) return;
      switch (expr.type) {
        case 'StringLiteral':
        case 'Literal':
          if (isString(expr)) visitString(expr, markAt ?? expr.start, where);
          return;
        case 'ConditionalExpression':
          collect(expr.consequent, where);
          collect(expr.alternate, where);
          return;
        case 'LogicalExpression':
          collect(expr.left, where);
          collect(expr.right, where);
          return;
        case 'ObjectExpression':
          for (const p of expr.properties) {
            if (p.type === 'ObjectProperty' || p.type === 'Property') {
              collect(p.value, where);
            }
          }
          return;
        case 'ArrayExpression':
          expr.elements.forEach((el: Node) => collect(el, where));
          return;
        case 'TSAsExpression':
        case 'TSSatisfiesExpression':
        case 'TSNonNullExpression':
        case 'ParenthesizedExpression':
        case 'TypeCastExpression':
          collect(expr.expression, where, markAt);
          return;
        case 'TemplateLiteral':
          if (expr.expressions.length > 0) {
            warn(
              expr,
              `color name built at runtime (${source.slice(
                expr.start,
                expr.end
              )}). The codemod can't map it; check each value it can take.`
            );
            note('color-roles:runtime');
          }
          return;
        default:
      }
    };

    /*
      Names bound to the theme's colors, with the scope each is declared in,
      so `colors.navy` counts only where `colors` is that binding (and not,
      say, an imported `colors`). `const c = theme.colors`, `const { colors }
      = theme`, `({ theme: { colors } }) =>`. Patterns that pull color keys
      out of `theme.colors` are kept to visit as color names.
    */
    const colorsBindings = new Map<string, Set<unknown>>();
    const colorPatterns: Node[] = [];
    const bind = (path: Path, name: string) => {
      const scope = path.scope?.lookup(name);
      if (!scope) return;
      const scopes = colorsBindings.get(name) ?? new Set();
      scopes.add(scope);
      colorsBindings.set(name, scopes);
    };
    /* `pattern` destructures a theme: find its `colors`. */
    const fromTheme = (path: Path, pattern: Node) => {
      for (const prop of pattern.properties ?? []) {
        if (prop.type !== 'ObjectProperty' && prop.type !== 'Property')
          continue;
        if (keyName(prop) !== 'colors') continue;
        const value =
          prop.value?.type === 'AssignmentPattern'
            ? prop.value.left
            : prop.value;
        if (value?.type === 'Identifier') bind(path, value.name);
        else if (value?.type === 'ObjectPattern') colorPatterns.push(value);
      }
    };
    root.find(j.VariableDeclarator).forEach((p) => {
      const { id, init } = p.node as unknown as Node;
      if (id.type === 'Identifier' && isThemeColors(init)) bind(p, id.name);
      else if (id.type === 'ObjectPattern') {
        if (isTheme(init)) fromTheme(p, id);
        else if (isThemeColors(init)) colorPatterns.push(id);
      }
    });
    root.find(j.ObjectPattern).forEach((p) => {
      for (const prop of (p.node as unknown as Node).properties ?? []) {
        if (
          (prop.type === 'ObjectProperty' || prop.type === 'Property') &&
          keyName(prop) === 'theme' &&
          prop.value?.type === 'ObjectPattern'
        ) {
          fromTheme(p, prop.value);
        }
      }
    });

    /* `theme.colors`, or a name bound to it in this scope. */
    const isColors = (n: Node | null | undefined, at: Path) =>
      isThemeColors(n) ||
      (n?.type === 'Identifier' &&
        !!colorsBindings.get(n.name)?.has(at.scope?.lookup(n.name)));

    /*
      `const { text, navy: n } = theme.colors`: each key is a color name.
      A rename rewrites the key and keeps the local name.
    */
    for (const pattern of colorPatterns) {
      for (const prop of pattern.properties ?? []) {
        if (prop.type !== 'ObjectProperty' && prop.type !== 'Property')
          continue;
        const name = keyName(prop);
        if (!name) continue;
        visit(
          prop,
          name,
          (role) =>
            prop.shorthand
              ? {
                  start: prop.start,
                  end: prop.end,
                  text: `'${role}': ${source.slice(
                    prop.value.start,
                    prop.value.end
                  )}`,
                }
              : { start: prop.key.start, end: prop.key.end, text: `'${role}'` },
          prop.start,
          'a key destructured from theme.colors'
        );
      }
    }

    root.find(j.JSXAttribute).forEach((p) => {
      const attr = p.node as unknown as Node;
      if (attr.name?.type !== 'JSXIdentifier' || !props.has(attr.name.name)) {
        return;
      }
      const { value } = attr;
      const where = `the \`${attr.name.name}\` prop`;
      if (isString(value)) collect(value, where, attr.start);
      else if (value?.type === 'JSXExpressionContainer') {
        collect(value.expression, where);
      }
    });

    root.find(j.Node).forEach((p) => {
      const node = p.node as unknown as Node;
      if (node.type === 'ObjectProperty' || node.type === 'Property') {
        const key = keyName(node);
        if (key && props.has(key)) {
          collect(
            node.value,
            `the \`${key}\` value`,
            isString(node.value) ? node.start : undefined
          );
        }
        return;
      }

      if (isMember(node) && isColors(node.object, p)) {
        const { property } = node;
        const name = node.computed
          ? isString(property)
            ? property.value
            : undefined
          : property?.name;
        if (!name) return;
        visit(
          node,
          name,
          (role) =>
            node.computed
              ? { start: property.start + 1, end: property.end - 1, text: role }
              : {
                  /* `.text` → `['text-default']`, keeping a `?.` */
                  start: node.object.end,
                  end: property.end,
                  text: `${
                    source.slice(node.object.end, property.start).includes('?.')
                      ? '?.'
                      : ''
                  }['${role}']`,
                },
          node.start,
          usedFor('a theme.colors lookup', propertyOf(p))
        );
        return;
      }

      if (
        node.type === 'CallExpression' &&
        node.callee?.type === 'Identifier' &&
        node.callee.name === 'themed' &&
        isString(node.arguments?.[0]) &&
        node.arguments[0].value.startsWith('colors.')
      ) {
        const arg = node.arguments[0];
        const name = arg.value.slice('colors.'.length);
        visit(
          arg,
          name,
          (role) => ({
            start: arg.start + 1,
            end: arg.end - 1,
            text: `colors.${role}`,
          }),
          node.start,
          usedFor("a themed('colors.…') lookup", propertyOf(p))
        );
      }
    });

    /*
      `var(--color-…)` in a string or template literal. A rename is applied
      in place; a name for a person gets its comment in front of the
      literal, outside the string.
    */
    root.find(j.Node).forEach((p) => {
      const node = p.node as unknown as Node;
      const literal = isString(node) || node.type === 'TemplateLiteral';
      if (!literal) return;
      const raw = source.slice(node.start, node.end);
      if (!mentionsOldVar(raw)) return;
      /* Names this literal still needs a person for, and names it replaced. */
      let open = false;
      const replaced: string[] = [];
      for (const hit of findOldVars(raw, manifest)) {
        const at = node.start + hit.at;
        /*
          The property is in the literal (`color: var(--color-red)`), or the
          literal is only the `var(` and its key says (`{ color: 'var(…)' }`).
        */
        const where = usedFor(
          'a CSS variable',
          hit.palette
            ? /^\s*var\(\s*$/.test(raw.slice(1, hit.at))
              ? propertyOf(p)
              : cssPropertyBefore(raw.slice(0, hit.at))
            : undefined
        );
        const role =
          hit.role ?? (hit.palette ? paletteDefault(hit.name, where) : null);
        if (role) {
          edits.push({
            start: at,
            end: at + `--color-${hit.name}`.length,
            text: `--color-${role}`,
          });
          replaced.push(hit.name);
          if (!hit.role) note('color-roles:palette-default');
          continue;
        }
        open = true;
        if (hit.alias) {
          if (!marked(node.start) && !seen.has(node.start)) {
            seen.add(node.start);
            edits.push({
              start: node.start,
              end: node.start,
              text: commentText(hit.name, hit.alias),
            });
          }
          warn(node, describe(hit.name, hit.alias));
          note('color-roles:manual');
        } else if (hit.palette) {
          const cssName = `--color-${hit.name}`;
          if (!marked(node.start) && !seen.has(node.start)) {
            seen.add(node.start);
            edits.push({
              start: node.start,
              end: node.start,
              text: paletteComment(hit.name, where),
            });
          }
          warn(node, paletteMessage(cssName, where));
          note('color-roles:palette');
        }
      }
      /* The comment sits in front of the literal, so it goes only when nothing in it is left. */
      if (!open) replaced.forEach((name) => unmark(node.start, name));
    });

    /* Card's variant, when Card comes from gamut. */
    const cardNames = new Set<string>();
    root.find(j.ImportDeclaration).forEach((p) => {
      const decl = p.node as unknown as Node;
      if (!GAMUT.test(decl.source.value)) return;
      for (const spec of decl.specifiers ?? []) {
        if (spec.type === 'ImportSpecifier' && spec.imported?.name === 'Card') {
          cardNames.add(spec.local?.name ?? 'Card');
        }
      }
    });
    if (cardNames.size > 0) {
      root.find(j.JSXOpeningElement).forEach((p) => {
        const el = p.node as unknown as Node;
        if (el.name?.type !== 'JSXIdentifier' || !cardNames.has(el.name.name)) {
          return;
        }
        for (const attr of el.attributes ?? []) {
          if (attr.type !== 'JSXAttribute' || attr.name?.name !== 'variant') {
            continue;
          }
          const lits: Node[] = [];
          const gather = (e: Node | null | undefined) => {
            if (!e) return;
            if (isString(e)) lits.push(e);
            else if (e.type === 'ConditionalExpression') {
              gather(e.consequent);
              gather(e.alternate);
            } else if (e.type === 'LogicalExpression') gather(e.right);
          };
          if (isString(attr.value)) gather(attr.value);
          else if (attr.value?.type === 'JSXExpressionContainer') {
            gather(attr.value.expression);
          }
          for (const lit of lits) {
            const to = CARD_VARIANTS[lit.value];
            if (!to) continue;
            edits.push({ start: lit.start + 1, end: lit.end - 1, text: to });
            if (lit.value === 'navy') {
              if (!marked(attr.start)) {
                edits.push({
                  start: attr.start,
                  end: attr.start,
                  text: NAVY_CARD,
                });
              }
              warn(
                lit,
                "Card's 'navy' variant becomes 'default', which renders light. Wrap the card in <ColorMode mode=\"dark\"> if it should stay dark."
              );
              note('color-roles:card-navy');
            }
          }
        }
      });
    }

    return edits;
  },
};

import { markComment } from '../../lib/markers';
import type { AstNode as Node, Edit, SpliceMigration } from '../../lib/types';
import {
  COMPONENT_NOTES,
  COMPONENT_VALUES,
} from '../../presets/color-roles/components';
import {
  cssPropertyBefore,
  paletteDefault,
} from '../../presets/color-roles/decisions';
import type {
  ColorAlias,
  ColorRolesManifest,
} from '../../presets/color-roles/manifest';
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
import { pointer } from '../../presets/color-roles/componentRows';
import { GAMUT_ONLY_KEYS, owners } from './owners';

/*
  Today's Gamut color names → roles, wherever a color name sits:

  - a color prop in JSX (`bg="background-primary"`) or in a style object
    (`css`, `variant`, `states`, plain objects), including the branches of a
    ternary or `&&`, and responsive objects and arrays;
  - `theme.colors.text` / `theme.colors['text-disabled']`, also through
    `props.theme`, `useTheme()`, a variable holding `theme.colors`, or
    `colors` destructured from the theme (`({ theme: { colors } }) =>`);
  - a mode's colors: `theme.modes.dark.text`, `modes[mode]['text']`, and
    the active colors and modes from `useColorModes()`;
  - `getColorValue('text')` from `useColorModes()`, and
    `theme._getColorValue('text')`;
  - keys destructured from `theme.colors` (`const { text } = theme.colors`);
  - `themed('colors.primary')`;
  - `var(--color-text)` inside a string or template literal, which becomes
    `var(--color-text-default)` (stylesheets are the
    color-roles-stylesheets migration);
  - component props whose values changed (components.ts): Card's
    `variant` onto design's `default` and `brand`, ProgressBar's removed
    `variant` deleted, and a comment where a variant that forced dark mode
    now follows the page.

  Only where Gamut reads the name (owners.ts): props of Gamut components
  and arguments of Gamut's style helpers. HTML and SVG elements, `style`
  props and other libraries' components are left alone. A local component
  or a free-standing object gets its Gamut-only keys (`bg`, `textColor`)
  rewritten; its `color` and `borderColor` could be CSS, so they only warn.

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

/* CSS keywords that are valid color values but not roles or old names. */
const NOT_A_ROLE_NAME = new Set([
  'transparent',
  'currentColor',
  'inherit',
  'initial',
  'unset',
  'none',
]);

/* Base colors the theme still defines: valid values, not roles or old names. */
const BASE_COLORS = new Set(['black', 'white']);

/* Raw CSS color syntax, and CSS variables that aren't Gamut's. */
const RAW_CSS =
  /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla|oklch|oklab|color-mix|lab|lch)\(|var\((?!\s*--color-))/i;

/* What a name outside Gamut would become, for the warning that leaves it. */
/*
  Gamut has no `background` prop, and its style config has no scale for it, so
  a role there is invalid CSS. A value that is a role (or an alias that maps
  to one) renames the prop to `bg`. Anything else is plain CSS and stays put.
*/
const backgroundCssMessage = (value: string) =>
  `\`background: '${value}'\` is plain CSS here. Gamut's \`background\` prop isn't on the color scale, so the value goes to CSS as is. To use a role, move it to \`bg\`.`;

/*
  `white` in `background` is a card on the page: its fill default is a role,
  so the prop becomes `bg` and the value becomes that role too.
*/
const whiteFill = (value: string) =>
  value === 'white' ? paletteDefault(value, 'the `background` prop') : null;

const outsideMessage = (name: string, where: string, then: string) =>
  `'${name}' is a Gamut color name in ${where}, but the codemod can't tell that Gamut reads it there, so it's left as is. If it reaches a Gamut component: ${then}`;

/* Babel AST nodes, loosely: positions plus whatever the type carries. */

/* The name a call is made by: `f()`, `x.f()`, but not `x[f]()`. */
const calleeName = (call: Node): string | undefined => {
  const callee = call.callee as Node | undefined;
  if (callee?.type === 'Identifier') return callee.name;
  if (callee?.type === 'MemberExpression' && !callee.computed)
    return callee.property?.name;
  return undefined;
};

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
    'Rename Gamut color names to roles; mark splits, retirements and pending names with the rule for each.',
  edits({ j, root, source, manifest, warn, note }) {
    const props = new Set(manifest.colorProps);
    const palette = new Set(manifest.oldPalette);
    const roles = new Set(manifest.roles);
    /*
      Names the file's addColors calls define. A spread there can define names
      the codemod can't read, so unknown names aren't flagged at all.
    */
    const themeKeys = new Set<string>();
    let themeSpread = false;
    root.find(j.CallExpression).forEach((p) => {
      const node = p.node as unknown as Node;
      if (calleeName(node) !== 'addColors') return;
      for (const arg of node.arguments ?? []) {
        if (arg.type !== 'ObjectExpression') continue;
        for (const prop of arg.properties ?? []) {
          if (prop.type === 'SpreadElement' || prop.type === 'SpreadProperty')
            themeSpread = true;
          else {
            const key = keyName(prop);
            if (key) themeKeys.add(key);
          }
        }
      }
    });
    const renamesBackground = (value: string) =>
      roles.has(value) ||
      (!!manifest.aliases[value] && isAutomatic(manifest.aliases[value]));
    const edits: Edit[] = [];
    const seen = new Set<number>();
    /* One comment per old name in a literal: `node.start` alone hid the second. */
    const markedNames = new Set<string>();

    const marked = (at: number) => markedBefore(source, at);
    const { ofElement, ofObject } = owners(j, root);

    /*
      A theme's addColors and addColorModes are read by Gamut, so the values
      in them are Gamut values even though the object is a plain literal.
    */
    const THEME_CALLS = new Set(['addColors', 'addColorModes']);
    const inThemeCall = (p: any) => {
      for (let at = p.parent; at; at = at.parent) {
        const node = at.node as Node;
        if (node.type !== 'CallExpression') continue;
        const name = calleeName(node);
        return !!name && THEME_CALLS.has(name);
      }
      return false;
    };

    /*
      The keys from the theme call's value down to a leaf (`background.warning`),
      for the message. addColorModes' first key is the mode, which isn't part of it.
    */
    const themePath = (p: any) => {
      const keys: string[] = [];
      let name: string | undefined;
      for (let at = p; at; at = at.parent) {
        const node = at.node as Node;
        if (node.type === 'CallExpression') {
          name = calleeName(node);
          break;
        }
        if (node.type !== 'ObjectProperty' && node.type !== 'Property')
          continue;
        const key = keyName(node);
        if (key) keys.unshift(key);
      }
      if (name === 'addColorModes') keys.shift();
      return keys.join('.');
    };

    /* Set while visiting a name the codemod can't tie to Gamut: warn only. */
    let outside = false;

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
      surface-brand is a flat fallback equal to surface-default. The brand
      look is a gradient layer that Gamut paints only inside Card brand and
      Alert, so a fill that moves to it looks like nothing changed.
    */
    const brandFill = (node: Node, name: string, target: string) => {
      if (!target.startsWith('surface-brand')) return;
      warn(
        node,
        `'${name}' becomes '${target}', a flat fallback equal to surface-default. The brand look is the --gradient-${target} layer, which Gamut paints only inside Card brand and Alert. Add the gradient by hand, or the fill looks like nothing changed.`
      );
      note('color-roles:brand-fill');
    };

    /*
      The role an automatic alias gives. A background on the page itself
      (a Page, Layout or Body element) is surface-default; the rest of the
      rule's default is the role the alias lists first.
    */
    const PAGE_ELEMENTS = new Set(['Page', 'Layout', 'Body']);
    const roleFor = (name: string, alias: ColorAlias, markAt: number) => {
      if (name === 'background-default') {
        const tag = /<([A-Za-z][\w.]*)(?=[^<>]*$)/.exec(
          source.slice(0, markAt)
        );
        if (tag && PAGE_ELEMENTS.has(tag[1])) return 'surface-default';
      }
      return alias.to[0];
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
      if (outside) {
        if (!alias && !palette.has(name)) return;
        const role = alias
          ? isAutomatic(alias)
            ? alias.to[0]
            : null
          : paletteDefault(name, where);
        warn(
          node,
          outsideMessage(
            name,
            where,
            role
              ? `use '${role}'.`
              : alias
              ? describe(name, alias)
              : paletteMessage(name, where)
          )
        );
        note('color-roles:outside-gamut');
        return;
      }
      if (alias) {
        if (isAutomatic(alias)) {
          const target = roleFor(name, alias, markAt);
          edits.push(replace(target));
          unmark(markAt, name);
          brandFill(node, name, target);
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
          brandFill(node, name, role);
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
      } else if (
        !themeSpread &&
        !themeKeys.has(name) &&
        !roles.has(name) &&
        !NOT_A_ROLE_NAME.has(name) &&
        !BASE_COLORS.has(name) &&
        !RAW_CSS.test(name) &&
        /* The codemod's own palette output (navy's neutral steps) is valid. */
        !name.startsWith('palette-')
      ) {
        /* A name the codemod has no rule for: flag it rather than pass it on. */
        const message = `'${name}' isn't a color role or a known old color name, so the codemod doesn't map it. ${pointer(
          name
        )} Then delete this comment.`;
        if (!marked(markAt)) {
          edits.push({
            start: markAt,
            end: markAt,
            text: markComment(MARK, message),
          });
        }
        warn(node, message);
        note('color-roles:unknown');
      }
    };

    const visitString = (lit: Node, markAt: number, where: string) => {
      /* A CSS variable is the var pass's, not a color name. */
      if (mentionsOldVar(lit.value)) return;
      visit(
        lit,
        lit.value,
        (role) => ({ start: lit.start + 1, end: lit.end - 1, text: role }),
        markAt,
        where
      );
    };

    /*
      An old name passed to a helper with `theme` (washBg('background-success',
      theme) reads theme.colors[wash]). The helper's argument isn't a Gamut
      prop, so it can't be rewritten here; it is flagged.
    */
    const flagHelperArgs = (call: Node) => {
      const args: Node[] = call.arguments ?? [];
      const takesTheme = args.some(
        (a) => a.type === 'Identifier' && a.name === 'theme'
      );
      if (!takesTheme) return;
      for (const a of args) {
        if (!isString(a)) continue;
        const known = manifest.aliases[a.value] || palette.has(a.value);
        if (!known || a.value.startsWith('palette-')) continue;
        if (!marked(a.start)) {
          edits.push({
            start: a.start,
            end: a.start,
            text: markComment(
              MARK,
              `'${a.value}' is passed to a helper that reads theme.colors, so the codemod can't map it. Check the name the helper looks up.`
            ),
          });
        }
        warn(
          a,
          `'${a.value}' is passed to a helper that reads the theme, so the codemod doesn't map it.`
        );
        note('color-roles:helper');
      }
    };
    root.find(j.CallExpression).forEach((p) => {
      flagHelperArgs(p.node as unknown as Node);
    });

    /*
      Destructured props whose default is a color name (`({ bg = 'navy-800' })`)
      and that reach a Gamut color prop: the default is a color value too.
      Filled in by the pass below, before the JSX attributes are visited.
    */
    const handledNames = new Set<string>();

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
          /* In `cond && color` the left side is the condition, not a value. */
          if (expr.operator !== '&&') collect(expr.left, where);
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
        case 'TemplateLiteral': {
          if (expr.expressions.length > 0) {
            warn(
              expr,
              `color name built at runtime (${source.slice(
                expr.start,
                expr.end
              )}). The codemod can't map it; check each value it can take.`
            );
            note('color-roles:runtime');
            return;
          }
          /* No interpolations: the one quasi is the whole name. */
          const { raw, cooked } = expr.quasis[0].value;
          if (typeof cooked !== 'string') return;
          if (cooked !== raw) {
            warn(
              expr,
              `color name written with escape sequences (${source.slice(
                expr.start,
                expr.end
              )}). The codemod doesn't map it; check it by hand.`
            );
            return;
          }
          visit(
            expr,
            cooked,
            (role) => ({
              start: expr.start + 1,
              end: expr.end - 1,
              text: role,
            }),
            markAt ?? expr.start,
            where
          );
          return;
        }
        case 'CallExpression':
        case 'Identifier': {
          /* A value that comes from elsewhere: flag it, since the role can't be read here. */
          if (expr.type === 'Identifier' && handledNames.has(expr.name)) return;
          const at = markAt ?? expr.start;
          const text = source.slice(expr.start, expr.end);
          const message = `\`${text}\` is a color value the codemod can't follow. Check each value it can take and set the role by hand, then delete this comment.`;
          if (!marked(at)) {
            edits.push({
              start: at,
              end: at,
              text: markComment(MARK, message),
            });
          }
          warn(expr, message);
          note('color-roles:untraced');
          return;
        }
        default:
      }
    };

    /*
      Names bound to the theme's color lookups, with the scope each is
      declared in, so `colors.navy` counts only where `colors` is that binding
      (and not, say, an imported `colors`). Three kinds:

      - colors: an object keyed by color name. `theme.colors`, one mode of
        `theme.modes` (`theme.modes.dark`, `modes[mode]`), and the active
        mode's colors from `useColorModes()`.
      - modes: `theme.modes`, or the modes from `useColorModes()`.
      - getColor: `theme._getColorValue`, or the getter from
        `useColorModes()`. Its first argument is a color name.

      Bound by `const c = theme.colors`, `const { colors, modes } = theme`,
      `({ theme: { colors } }) =>` and `const [mode, colors, modes,
      getColorValue] = useColorModes()`. Patterns that pull color keys out of
      a colors object are kept to visit as color names.
    */
    type Kind = 'colors' | 'modes' | 'getColor';
    const bindings = new Map<string, Map<unknown, Kind>>();
    const colorPatterns: Node[] = [];
    const bind = (path: Path, name: string, kind: Kind) => {
      const scope = path.scope?.lookup(name);
      if (!scope) return;
      const scopes = bindings.get(name) ?? new Map();
      scopes.set(scope, kind);
      bindings.set(name, scopes);
    };
    /* `useColorModes()`, and which of its results each index is. */
    const isUseColorModes = (n: Node | null | undefined) =>
      !!n &&
      n.type === 'CallExpression' &&
      n.callee?.type === 'Identifier' &&
      n.callee.name === 'useColorModes';
    const COLOR_MODES_RESULTS: (Kind | undefined)[] = [
      undefined,
      'colors',
      'modes',
      'getColor',
    ];
    const THEME_KEYS: Record<string, Kind> = {
      colors: 'colors',
      modes: 'modes',
      _getColorValue: 'getColor',
    };

    const kindOf = (n: Node | null | undefined, at: Path): Kind | undefined => {
      if (!n) return undefined;
      if (n.type === 'Identifier') {
        return bindings.get(n.name)?.get(at.scope?.lookup(n.name));
      }
      if (n.type === 'TSNonNullExpression' || n.type === 'TSAsExpression') {
        return kindOf(n.expression, at);
      }
      if (!isMember(n)) return undefined;
      if (!n.computed && isTheme(n.object)) {
        return THEME_KEYS[n.property?.name];
      }
      if (
        n.computed &&
        isUseColorModes(n.object) &&
        n.property?.type === 'NumericLiteral'
      ) {
        return COLOR_MODES_RESULTS[n.property.value];
      }
      /* One mode of the modes: `modes.dark`, `modes[mode]`. */
      return kindOf(n.object, at) === 'modes' ? 'colors' : undefined;
    };

    /* `pattern` pulls names out of something of `kind`. */
    const destructure = (path: Path, pattern: Node, kind: Kind) => {
      if (kind === 'colors') {
        colorPatterns.push(pattern);
        return;
      }
      if (kind !== 'modes') return;
      /* `const { light, dark } = theme.modes`: each one is a mode's colors. */
      for (const prop of pattern.properties ?? []) {
        if (prop.type !== 'ObjectProperty' && prop.type !== 'Property')
          continue;
        const value =
          prop.value?.type === 'AssignmentPattern'
            ? prop.value.left
            : prop.value;
        if (value?.type === 'Identifier') bind(path, value.name, 'colors');
        else if (value?.type === 'ObjectPattern') colorPatterns.push(value);
      }
    };
    /* `pattern` destructures a theme: find its `colors`, `modes` and getter. */
    const fromTheme = (path: Path, pattern: Node) => {
      for (const prop of pattern.properties ?? []) {
        if (prop.type !== 'ObjectProperty' && prop.type !== 'Property')
          continue;
        const kind = THEME_KEYS[keyName(prop) ?? ''];
        if (!kind) continue;
        const value =
          prop.value?.type === 'AssignmentPattern'
            ? prop.value.left
            : prop.value;
        if (value?.type === 'Identifier') bind(path, value.name, kind);
        else if (value?.type === 'ObjectPattern') {
          destructure(path, value, kind);
        }
      }
    };
    root.find(j.VariableDeclarator).forEach((p) => {
      const { id, init } = p.node as unknown as Node;
      if (id.type === 'Identifier') {
        const kind = kindOf(init, p);
        if (kind) bind(p, id.name, kind);
      } else if (id.type === 'ObjectPattern') {
        if (isTheme(init)) fromTheme(p, id);
        else {
          const kind = kindOf(init, p);
          if (kind) destructure(p, id, kind);
        }
      } else if (id.type === 'ArrayPattern' && isUseColorModes(init)) {
        (id.elements ?? []).forEach((el: Node | null, i: number) => {
          const kind = COLOR_MODES_RESULTS[i];
          if (!el || !kind) return;
          if (el.type === 'Identifier') bind(p, el.name, kind);
          else if (el.type === 'ObjectPattern') destructure(p, el, kind);
        });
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

    /*
      A callback on a createTheme chain (`.addScale('borders', ({ colors }) =>`)
      gets the theme as its first argument, so its `colors` is the theme's.
    */
    const onThemeChain = (call: Node | undefined): boolean => {
      for (let n = call; n?.type === 'CallExpression'; ) {
        const callee = n.callee as Node;
        if (callee?.type === 'Identifier') return callee.name === 'createTheme';
        if (callee?.type !== 'MemberExpression') return false;
        n = callee.object as Node;
      }
      return false;
    };
    root.find(j.Function).forEach((p) => {
      const parent = p.parent?.node as Node | undefined;
      if (!onThemeChain(parent)) return;
      const [param] = (p.node as unknown as Node).params ?? [];
      if (param?.type === 'ObjectPattern') fromTheme(p, param);
    });

    /* A colors object: `theme.colors`, a mode, or a name bound to one. */
    const isColors = (n: Node | null | undefined, at: Path) =>
      kindOf(n, at) === 'colors';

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

    /* Destructuring defaults, for names that go straight into a Gamut color prop. */
    const colorLocals = new Set<string>();
    root.find(j.JSXAttribute).forEach((p) => {
      const attr = p.node as unknown as Node;
      if (attr.name?.type !== 'JSXIdentifier' || !props.has(attr.name.name)) {
        return;
      }
      if (attr.value?.type !== 'JSXExpressionContainer') return;
      if (attr.value.expression?.type !== 'Identifier') return;
      if (ofElement(p.parent).kind === 'other') return;
      colorLocals.add(attr.value.expression.name);
    });
    root.find(j.ObjectPattern).forEach((p) => {
      for (const prop of (p.node as unknown as Node).properties ?? []) {
        const { value } = prop;
        if (
          value?.type !== 'AssignmentPattern' ||
          value.left?.type !== 'Identifier' ||
          !colorLocals.has(value.left.name) ||
          !isString(value.right)
        ) {
          continue;
        }
        handledNames.add(value.left.name);
        /* The context is the Gamut prop the local feeds, the same as an attribute. */
        const key = prop.key?.name ?? value.left.name;
        collect(value.right, `the \`${key}\` prop`, value.right.start);
      }
    });

    root.find(j.JSXAttribute).forEach((p) => {
      const attr = p.node as unknown as Node;
      if (attr.name?.type !== 'JSXIdentifier' || !props.has(attr.name.name)) {
        return;
      }
      const openingPath = p.parent;
      const opening = openingPath?.node as Node | undefined;
      if (opening?.type !== 'JSXOpeningElement' || !openingPath) return;
      const owner = ofElement(openingPath);
      if (owner.kind === 'other') return;
      outside = owner.kind === 'local' && !GAMUT_ONLY_KEYS.has(attr.name.name);
      const { value } = attr;
      const where = `the \`${attr.name.name}\` prop`;
      /*
        Gamut has no `background` prop; a role name there is raw CSS the
        browser ignores. It becomes `bg`, once the value is a role. An element
        that already sets `bg` gets a comment instead: two of them would clash.
      */
      const background =
        attr.name.name === 'background' &&
        owner.kind === 'gamut' &&
        isString(value)
          ? value.value
          : undefined;
      const fill =
        background !== undefined && !renamesBackground(background)
          ? whiteFill(background)
          : null;
      if (background !== undefined && !renamesBackground(background) && !fill) {
        /* Plain CSS, which the browser paints as is. A raw color isn't a name to act on. */
        if (!RAW_CSS.test(background))
          warn(attr, backgroundCssMessage(background));
        return;
      }
      if (background !== undefined) {
        const clash = (opening.attributes ?? []).some(
          (a: Node) => a.type === 'JSXAttribute' && a.name?.name === 'bg'
        );
        if (clash) {
          const message = `\`background="${background}"\` and \`bg\` are both set on this element. Gamut has no \`background\` prop, so keep the one you mean and delete this comment.`;
          if (!marked(attr.start)) {
            edits.push({
              start: attr.start,
              end: attr.start,
              text: markComment(MARK, message),
            });
          }
          warn(attr, message);
          return;
        }
        edits.push({ start: attr.name.start, end: attr.name.end, text: 'bg' });
        if (fill && isString(value)) {
          edits.push({
            start: value.start + 1,
            end: value.end - 1,
            text: fill,
          });
          return;
        }
      }
      if (isString(value)) collect(value, where, attr.start);
      else if (value?.type === 'JSXExpressionContainer') {
        collect(value.expression, where);
      }
      outside = false;
    });

    root.find(j.Node).forEach((p) => {
      const node = p.node as unknown as Node;
      if (node.type === 'ObjectProperty' || node.type === 'Property') {
        const key = keyName(node);
        /* A theme's own keys (success, text, …) take Gamut color names as values. */
        if (key && isString(node.value) && inThemeCall(p)) {
          outside = false;
          /*
            A border key names an old border name (`border.primary` is
            `border-primary`). Its split or merge decides the role, not the
            value's palette default, which would give every key border-subtle.
          */
          const border = /^border\.(\w+)$/.exec(themePath(p));
          const alias = border && manifest.aliases[`border-${border[1]}`];
          if (border && alias) {
            const name = `border-${border[1]}`;
            if (isAutomatic(alias)) {
              edits.push({
                start: node.value.start + 1,
                end: node.value.end - 1,
                text: alias.to[0],
              });
              unmark(node.start, name);
            } else {
              /*
                A key sets the dark-mode color for every use of the name, not
                one border, so the usage split alone reads as if it were local.
              */
              const text = `${describe(
                name,
                alias
              )} This key sets the dark-mode color for every use of \`${name}\`. Pick the role most of those uses need.`;
              if (!marked(node.start)) {
                edits.push({
                  start: node.start,
                  end: node.start,
                  text: markComment(MARK, text),
                });
              }
              warn(node, text);
              note('color-roles:manual');
            }
            return;
          }
          collect(
            node.value,
            `the \`${themePath(p)}\` theme color`,
            node.start
          );
          return;
        }
        /* A group's keys are the leaves that take colors; each one is visited itself. */
        if (key && node.value?.type === 'ObjectExpression' && inThemeCall(p))
          return;
        if (key && props.has(key)) {
          const owner = ofObject(p);
          if (owner.kind === 'other') return;
          if (
            key === 'background' &&
            owner.kind === 'gamut' &&
            isString(node.value)
          ) {
            const fill = renamesBackground(node.value.value)
              ? null
              : whiteFill(node.value.value);
            if (!renamesBackground(node.value.value) && !fill) {
              if (!RAW_CSS.test(node.value.value))
                warn(node, backgroundCssMessage(node.value.value));
              return;
            }
            edits.push({
              start: node.key.start,
              end: node.key.end,
              text: node.key.type === 'Identifier' ? 'bg' : "'bg'",
            });
            if (fill) {
              edits.push({
                start: node.value.start + 1,
                end: node.value.end - 1,
                text: fill,
              });
              return;
            }
          }
          outside =
            owner.kind === 'local' &&
            !GAMUT_ONLY_KEYS.has(key) &&
            !inThemeCall(p);
          collect(
            node.value,
            `the \`${key}\` value`,
            isString(node.value) ? node.start : undefined
          );
          outside = false;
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
          usedFor(
            isThemeColors(node.object)
              ? 'a theme.colors lookup'
              : 'a theme color lookup',
            propertyOf(p)
          )
        );
        return;
      }

      /* `getColorValue('navy-900')`, `theme._getColorValue('text')`. */
      if (
        (node.type === 'CallExpression' ||
          node.type === 'OptionalCallExpression') &&
        kindOf(node.callee, p) === 'getColor' &&
        isString(node.arguments?.[0])
      ) {
        const arg = node.arguments[0];
        visit(
          arg,
          arg.value,
          (role) => ({ start: arg.start + 1, end: arg.end - 1, text: role }),
          node.start,
          usedFor('a getColorValue() lookup', propertyOf(p))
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
      /*
        A comment goes in front of the enclosing JSX attribute when the
        literal is its value: inside the attribute, between `=` and the quote,
        it isn't where a person looks for it.
      */
      const holder = p.parent?.node as Node | undefined;
      const markAt =
        holder?.type === 'JSXAttribute' && holder.value === node
          ? holder.start
          : node.start;
      /* Names this literal still needs a person for, and names it replaced. */
      let open = false;
      const replaced: string[] = [];
      for (const hit of findOldVars(raw, manifest)) {
        const at = node.start + hit.at;
        /*
          Inside a `${…}` the hit belongs to the expression, which the literal
          visitor for that string (or nested template) handles on its own.
        */
        if (
          node.type === 'TemplateLiteral' &&
          node.expressions.some((e: Node) => at >= e.start && at < e.end)
        ) {
          continue;
        }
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
          const key = `${node.start}:${hit.name}`;
          if (!marked(markAt) && !markedNames.has(key)) {
            markedNames.add(key);
            edits.push({
              start: markAt,
              end: markAt,
              text: commentText(hit.name, hit.alias),
            });
          }
          warn(node, describe(hit.name, hit.alias));
          note('color-roles:manual');
        } else if (hit.palette) {
          const cssName = `--color-${hit.name}`;
          const key = `${node.start}:${hit.name}`;
          if (!marked(markAt) && !markedNames.has(key)) {
            markedNames.add(key);
            edits.push({
              start: markAt,
              end: markAt,
              text: paletteComment(hit.name, where),
            });
          }
          warn(node, paletteMessage(cssName, where));
          note('color-roles:palette');
        }
      }
      /* The comment sits in front of the literal, so it goes only when nothing in it is left. */
      if (!open) replaced.forEach((name) => unmark(markAt, name));
    });

    /*
      Component props whose values changed (components.ts), on Gamut's
      components, including `styled()` wrappers of them and deep imports.
    */
    root.find(j.JSXOpeningElement).forEach((p) => {
      const el = p.node as unknown as Node;
      const owner = ofElement(p);
      if (owner.kind !== 'gamut') return;
      const notice = COMPONENT_NOTES[owner.component];
      if (notice) note(notice);
      const table = COMPONENT_VALUES[owner.component];
      if (!table) return;
      for (const attr of el.attributes ?? []) {
        if (attr.type !== 'JSXAttribute') continue;
        const prop: string | undefined = attr.name?.name;
        const changes = prop ? table[prop] : undefined;
        if (!prop || !changes) continue;
        /* The literals the value can be, and whether anything else can reach it. */
        const lits: Node[] = [];
        let dynamic = false;
        const gather = (e: Node | null | undefined) => {
          if (!e) return;
          if (isString(e)) lits.push(e);
          else if (e.type === 'ConditionalExpression') {
            gather(e.consequent);
            gather(e.alternate);
          } else if (e.type === 'LogicalExpression') {
            /* `a || b` and `a ?? b` can return either side. */
            gather(e.left);
            gather(e.right);
          } else if (
            e.type === 'TSAsExpression' ||
            e.type === 'ParenthesizedExpression'
          ) {
            gather(e.expression);
          } else dynamic = true;
        };
        if (isString(attr.value)) gather(attr.value);
        else if (attr.value?.type === 'JSXExpressionContainer') {
          gather(attr.value.expression);
        }
        /* A removed prop goes whole, once every value it can take is known. */
        const removing =
          !dynamic &&
          lits.length > 0 &&
          lits.every((lit) => changes[lit.value]?.remove);
        const inPlace: string[] = [];
        for (const lit of lits) {
          const change = changes[lit.value];
          if (!change) continue;
          if (change.to && !removing) {
            edits.push({
              start: lit.start + 1,
              end: lit.end - 1,
              text: change.to,
            });
          }
          if (change.comment) {
            if (removing) {
              if (!inPlace.includes(change.comment)) {
                inPlace.push(change.comment);
              }
            } else if (!marked(attr.start)) {
              edits.push({
                start: attr.start,
                end: attr.start,
                text: markComment(MARK, change.comment),
              });
            }
            warn(lit, change.comment);
          }
          if (change.note) note(change.note);
        }
        if (removing) {
          /* Take the whitespace in front with it, so no gap is left. */
          let { start } = attr;
          while (start > 0 && /\s/.test(source[start - 1])) start -= 1;
          edits.push({
            start,
            end: attr.end,
            text: inPlace.map((c) => ` /* ${MARK} ${c} */`).join(''),
          });
        }
        if (dynamic && Object.values(changes).every((c) => c.remove)) {
          warn(
            attr,
            `${owner.component}'s \`${prop}\` prop is removed, and it's set from an expression the codemod can't read. Delete it.`
          );
        } else if (dynamic) {
          const list = Object.entries(changes)
            .map(([from, c]) => (c.to ? `'${from}' → '${c.to}'` : `'${from}'`))
            .join(', ');
          warn(
            attr,
            `${owner.component}'s \`${prop}\` is set from an expression the codemod can't read. Check each value it can take: ${list} changed.`
          );
        }
      }
    });

    return edits;
  },
};

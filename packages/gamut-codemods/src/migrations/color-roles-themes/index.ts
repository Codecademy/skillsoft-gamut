import type { Edit, SpliceMigration } from '../../lib/types';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';
import { MARK, markedBefore, staleMark } from '../color-roles/cssVars';

/*
  The old themes' names → the themes that replace them, wherever they're
  imported from gamut-styles:

  - `coreTheme`, `platformTheme` and `adminTheme` → `codecademyTheme`, the
    rebuild of the core theme.
  - `percipioTheme` and `lxStudioTheme` → `gamutTheme`, the default theme.
  All five are removed.
  - Every old theme type (`CoreTheme`, `PercipioTheme`, …) → `GamutTheme`,
    which types every theme, and each `*ThemeShape` → `GamutThemeShape`.

  An aliased import (`percipioTheme as theme`) only has its imported name
  changed. An unaliased one is renamed everywhere the file uses it. Two old
  names that land on one new name (`coreTheme` and `adminTheme`, say)
  would import it twice, so the second import is dropped.

  `<GamutProvider theme={gamutTheme}>` passes the default, so the prop goes,
  and the import too when nothing else in the file uses it.

  `platformTheme` started in dark mode and `codecademyTheme` starts light, so a
  platform app would flip to light with nothing to say why. Its provider
  keeps the prop, with a comment saying how to keep the app dark.
*/

const PLATFORM_DARK =
  'platformTheme started in dark mode; codecademyTheme starts light. Where the app should stay dark, wrap it in <ColorMode mode="dark">, then delete this comment.';

const OLD_THEMES: Record<string, 'gamut' | 'codecademy'> = {
  core: 'codecademy',
  percipio: 'gamut',
  admin: 'codecademy',
  platform: 'codecademy',
  lxStudio: 'gamut',
};

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

const RENAMES: Record<string, string> = Object.fromEntries(
  Object.entries(OLD_THEMES).flatMap(([old, to]) => [
    [`${old}Theme`, `${to}Theme`],
    [`${capitalize(old)}Theme`, 'GamutTheme'],
    [`${capitalize(old)}ThemeShape`, 'GamutThemeShape'],
  ])
);

const GAMUT_STYLES = /(^|\/)gamut-styles$/;

/*
  Removed with lxStudioTheme. Each points at its gamutTheme equivalent: the
  border radii gamutTheme is built on, and the color roles that replace the
  palette. Border tokens are a later change (GMT-1829).
*/
const LX_EXPORT_MESSAGES: Record<string, string> = {
  lxStudioBorderRadii:
    'Removed with lxStudioTheme. Use `borderRadii` from @skillsoft/gamut-styles instead: gamutTheme is built on it. Its values differ from lxStudio’s, so check the radii on screen. Dedicated border tokens are coming (GMT-1829).',
  lxStudioColors:
    'Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token.',
  lxStudioPalette:
    'Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token.',
};
const LX_EXPORTS = new Set(Object.keys(LX_EXPORT_MESSAGES));
const THEME_EXPORT_MESSAGE =
  '`theme` was coreTheme. It is now gamutTheme, which would change the look, so this imports codecademyTheme, which keeps the Codecademy look. For the Skillsoft look, import gamutTheme instead.';

interface Node {
  type: string;
  start: number;
  end: number;
  loc?: { start: { line: number } } | null;
  [key: string]: any;
}

export const colorRolesThemes: SpliceMigration<ColorRolesManifest> = {
  name: 'color-roles-themes',
  kind: 'splice',
  description:
    'Rename the old themes to the themes that replace them: coreTheme, platformTheme and adminTheme to codecademyTheme, percipioTheme and lxStudioTheme to gamutTheme.',
  edits({ j, root, source, note, warn, manifest }) {
    const edits: Edit[] = [];
    const seen = new Set<number>();
    const push = (e: Edit) => {
      if (seen.has(e.start)) return;
      seen.add(e.start);
      edits.push(e);
    };
    /* Unaliased imports, renamed across the file. */
    const local = new Map<string, string>();

    /* gamut-styles imports, whose names the import pass handles itself. */
    const imports: Node[] = [];
    root.find(j.ImportDeclaration).forEach((p) => {
      const decl = p.node as unknown as Node;
      if (GAMUT_STYLES.test(decl.source.value)) imports.push(decl);
    });
    const specifiers: Node[] = imports.flatMap((decl) =>
      (decl.specifiers ?? []).filter((s: Node) => s.type === 'ImportSpecifier')
    );
    const inImports = (n: Node) =>
      imports.some((d) => n.start >= d.start && n.end <= d.end);
    /* The name a specifier binds once this run is done. */
    const finalName = (spec: Node): string => {
      const name: string = spec.imported?.name;
      return spec.local?.name !== name
        ? spec.local.name
        : RENAMES[name] ?? name;
    };
    /* The name a specifier imports once this run is done. */
    const finalImport = (spec: Node): string =>
      RENAMES[spec.imported?.name] ?? spec.imported?.name;

    /*
      `<GamutProvider theme={gamutTheme}>` passes the default, so the prop
      goes, along with the import if nothing else uses it. A provider passing
      `platformTheme` gets the dark-mode comment instead.
    */
    const providers = new Set(
      specifiers
        .filter((s) => s.imported?.name === 'GamutProvider')
        .map((s) => s.local?.name)
    );
    const gamutLocals = new Map<string, string>(
      specifiers
        .filter((s) => finalImport(s) === 'gamutTheme')
        .map((s) => [s.local?.name, finalName(s)])
    );
    const platformLocals = new Set(
      specifiers
        .filter((s) => s.imported?.name === 'platformTheme')
        .map((s) => s.local?.name)
    );
    const removed: { start: number; end: number }[] = [];
    const emptied = new Set<string>();
    if (
      providers.size > 0 &&
      (gamutLocals.size > 0 || platformLocals.size > 0)
    ) {
      root.find(j.JSXAttribute).forEach((p) => {
        const attr = p.node as unknown as Node;
        const owner = p.parent?.node as Node | undefined;
        const { value } = attr;
        if (
          attr.name?.name !== 'theme' ||
          owner?.name?.type !== 'JSXIdentifier' ||
          !providers.has(owner.name.name) ||
          value?.type !== 'JSXExpressionContainer' ||
          value.expression?.type !== 'Identifier'
        ) {
          return;
        }
        if (platformLocals.has(value.expression.name)) {
          if (!markedBefore(source, attr.start)) {
            push({
              start: attr.start,
              end: attr.start,
              text: `/* ${MARK} ${PLATFORM_DARK} */ `,
            });
          }
          return;
        }
        if (!gamutLocals.has(value.expression.name)) return;
        let { start } = attr;
        while (start > 0 && /\s/.test(source[start - 1])) start -= 1;
        removed.push({ start, end: attr.end });
        push({ start, end: attr.end, text: '' });
        emptied.add(gamutLocals.get(value.expression.name)!);
        note('color-roles:themes');
      });
    }

    /* `x.percipioTheme` and `{ percipioTheme: … }` name something else. */
    const isReference = (p: any) => {
      const parent = p.parent?.node as Node | undefined;
      if (!parent || parent.computed) return true;
      /* ast-types counts JSX names as identifiers: `theme=` isn't a use. */
      if (parent.type === 'JSXAttribute' && parent.name === p.node) {
        return false;
      }
      if (
        (parent.type === 'MemberExpression' ||
          parent.type === 'OptionalMemberExpression') &&
        parent.property === p.node
      ) {
        return false;
      }
      return !(
        (parent.type === 'ObjectProperty' || parent.type === 'Property') &&
        parent.key === p.node &&
        !parent.shorthand
      );
    };
    const inRemoved = (n: Node) =>
      removed.some((r) => n.start >= r.start && n.end <= r.end);

    /* The emptied names nothing else uses: their imports go too. */
    const unused = new Set(emptied);
    if (unused.size > 0) {
      root.find(j.Identifier).forEach((p) => {
        const id = p.node as unknown as Node;
        const to = gamutLocals.get(id.name);
        if (!to || !unused.has(to)) return;
        if (inImports(id) || inRemoved(id) || !isReference(p)) return;
        unused.delete(to);
      });
    }

    /* Names the file already binds from gamut-styles and keeps. */
    const bound = new Set<string>(
      specifiers
        .filter((s) => !RENAMES[s.imported?.name] && !unused.has(finalName(s)))
        .map((s) => s.local?.name)
    );

    /*
      Every name the file uses outside the gamut-styles imports. A new name
      already in use here (a local `codecademyTheme`, a parameter of that
      name) would clash with the import or capture the renamed references,
      so that import keeps the old name as an alias instead.
    */
    let usedNames: Set<string> | null = null;
    const isUsed = (name: string) => {
      if (!usedNames) {
        usedNames = new Set<string>();
        root.find(j.Identifier).forEach((p) => {
          const id = p.node as unknown as Node;
          if (!inImports(id)) usedNames?.add(id.name);
        });
      }
      return usedNames.has(name);
    };

    /*
      `lxStudioPalette` whose only uses are spreads into a theme. Its import
      goes, and each spread is removed with a marker in its place.
    */
    const paletteLocals = new Set<string>(
      specifiers
        .filter((s) => s.imported?.name === 'lxStudioPalette')
        .map((s) => s.local?.name)
    );
    const paletteSpreads: Node[] = [];
    root.find(j.SpreadElement).forEach((p) => {
      const node = p.node as unknown as Node;
      if (paletteLocals.has(node.argument?.name)) paletteSpreads.push(node);
    });
    const spreadArgs = new Set(paletteSpreads.map((n) => n.argument.start));
    const paletteUsed = new Set<string>();
    if (paletteLocals.size > 0) {
      root.find(j.Identifier).forEach((p) => {
        const id = p.node as unknown as Node;
        if (!paletteLocals.has(id.name) || inImports(id)) return;
        if (spreadArgs.has(id.start) || !isReference(p)) return;
        paletteUsed.add(id.name);
      });
    }
    const paletteDrop = new Set<string>(
      [...paletteLocals].filter((n) => n && !paletteUsed.has(n))
    );

    for (const decl of imports) {
      const specs: Node[] = decl.specifiers ?? [];
      const dropped = new Set<Node>();
      /* One marker above the import, so the build error has a line to find. */
      const lxMarks: string[] = [];
      for (const spec of specs) {
        if (spec.type !== 'ImportSpecifier') continue;
        const name: string = spec.imported?.name;
        const to = RENAMES[name];
        if (unused.has(finalName(spec))) {
          dropped.add(spec);
          continue;
        }
        if (name === 'lxStudioPalette' && paletteDrop.has(spec.local?.name)) {
          dropped.add(spec);
          continue;
        }
        if (LX_EXPORTS.has(name)) {
          /* The import stays, so the build fails on it until a person picks a replacement. */
          const message = `${name}: ${LX_EXPORT_MESSAGES[name]}`;
          warn(spec, message);
          note('color-roles:removed-exports');
          lxMarks.push(message);
          continue;
        }
        /*
          `theme` was coreTheme. It's now gamutTheme, so it would silently
          switch the look: import codecademyTheme under the same local name.
        */
        if (name === 'theme') {
          warn(spec, THEME_EXPORT_MESSAGE);
          note('color-roles:theme-export');
          const aliased = spec.local?.name !== name;
          push({
            start: spec.imported.start,
            end: spec.imported.end,
            text: aliased ? 'codecademyTheme' : 'codecademyTheme as theme',
          });
          continue;
        }
        if (!to) continue;
        note('color-roles:themes');
        if (name === 'platformTheme') {
          warn(spec, PLATFORM_DARK);
          note('color-roles:platform-dark');
        }
        const aliased = spec.local?.name !== name;
        /* A collision keeps the old name as the local, so nothing else moves. */
        const collides = !aliased && isUsed(to) && !bound.has(to);
        if (!aliased && !collides) local.set(name, to);
        const binds = aliased ? finalName(spec) : collides ? name : to;
        if (bound.has(binds)) {
          dropped.add(spec);
          continue;
        }
        bound.add(binds);
        /* An earlier run's comment on `CoreTheme`, which this run resolves. */
        const stale = staleMark(source, spec.start, name);
        if (stale) push({ ...stale, text: '' });
        push({
          start: spec.imported.start,
          end: spec.imported.end,
          text: collides ? `${to} as ${name}` : to,
        });
      }
      if (lxMarks.length > 0 && !markedBefore(source, decl.start)) {
        push({
          start: decl.start,
          end: decl.start,
          text: `/* ${MARK} ${lxMarks.join(' ')} */\n`,
        });
      }
      if (dropped.size === 0) continue;
      const kept = specs.filter((s) => !dropped.has(s));
      if (kept.length === 0) {
        const after = source[decl.end] === '\n' ? 1 : 0;
        push({ start: decl.start, end: decl.end + after, text: '' });
        continue;
      }
      /*
        Drop each duplicate with the separator before it, or, ahead of the
        first kept import, the one after it, so the ranges never overlap.
      */
      const firstKept = specs.indexOf(kept[0]);
      for (const spec of dropped) {
        const i = specs.indexOf(spec);
        const range =
          i < firstKept
            ? { start: spec.start, end: specs[i + 1].start }
            : { start: specs[i - 1].end, end: spec.end };
        push({ ...range, text: '' });
      }
    }

    /*
      Takes a spread out, with the comma that separates it from a neighbour,
      so the object stays valid. `marker` goes in its place, if given.
    */
    const removeSpread = (node: Node, marker: string | null) => {
      let { start, end } = node;
      let k = end;
      while (k < source.length && /\s/.test(source[k])) k += 1;
      if (source[k] === ',') {
        end = k + 1;
      } else {
        let b = start - 1;
        while (b >= 0 && /\s/.test(source[b])) b -= 1;
        if (source[b] === ',') start = b;
      }
      push({ start, end, text: marker ?? '' });
    };

    /*
      A removed export spread into a theme (`...lxStudioPalette`) is used
      where the build fails, so it gets its own marker there, not just the
      import's. When the import has no other use, the spread is removed and
      the marker takes its place. Otherwise the spread stays, since there is
      no value to put in its place.
    */
    const lxLocals = new Map(
      specifiers
        .filter((s) => LX_EXPORTS.has(s.imported?.name))
        .map((s) => [s.local?.name, s.imported.name])
    );
    root.find(j.SpreadElement).forEach((p) => {
      const node = p.node as unknown as Node;
      const name = lxLocals.get(node.argument?.name);
      if (!name) return;
      const removable =
        name === 'lxStudioPalette' && paletteDrop.has(node.argument.name);
      const message = removable
        ? `${name} spread was removed, since the palette no longer exists. Theme values in this chain that named its colors stop resolving after that, so pick a role for each.`
        : `${name} spreads a palette that's been removed. Delete the spread. Theme values in this chain that named its colors stop resolving after that, so pick a role for each.`;
      warn(node, message);
      note('color-roles:removed-exports');
      const marked = markedBefore(source, node.start);
      if (removable) {
        removeSpread(node, marked ? null : `/* ${MARK} ${message} */ `);
        return;
      }
      if (!marked) {
        push({
          start: node.start,
          end: node.start,
          text: `/* ${MARK} ${message} */ `,
        });
      }
    });

    /*
      `t.colors['navy']` on an object the color-roles pass doesn't recognize.
      It may be Gamut's theme, so say so rather than guess. `theme.colors` is
      left to that pass.
    */
    const oldKeys = new Set([
      ...Object.keys(manifest.aliases),
      ...manifest.oldPalette,
    ]);
    root.find(j.MemberExpression).forEach((p) => {
      const n = p.node as unknown as Node;
      const holder = n.object as Node | undefined;
      if (
        holder?.type !== 'MemberExpression' ||
        holder.property?.name !== 'colors' ||
        holder.computed ||
        holder.object?.type !== 'Identifier' ||
        holder.object.name === 'theme'
      ) {
        return;
      }
      const key = n.computed ? n.property?.value : n.property?.name;
      if (typeof key !== 'string' || !oldKeys.has(key)) return;
      warn(
        n,
        `'${key}' is read from \`${holder.object.name}.colors\`. If that's Gamut's theme, the name must change; check it by hand.`
      );
      note('color-roles:lookups');
    });

    /*
      addColors and addColorModes write theme keys. A key that's a role or an
      old name replaces that role in every mode, so every surface that uses
      it changes. Say so where the key is set.
    */
    const keyNames = new Set([...manifest.roles, ...oldKeys]);
    const walkKeys = (obj: Node, found: Set<string>) => {
      for (const prop of obj.properties ?? []) {
        if (prop.type !== 'ObjectProperty' && prop.type !== 'Property')
          continue;
        if (prop.computed) continue;
        const key =
          prop.key?.type === 'Identifier' ? prop.key.name : prop.key?.value;
        if (typeof key === 'string' && keyNames.has(key)) found.add(key);
        if (prop.value?.type === 'ObjectExpression')
          walkKeys(prop.value, found);
      }
    };
    root.find(j.CallExpression).forEach((p) => {
      const node = p.node as unknown as Node;
      const callee = node.callee as Node;
      const fn =
        callee?.type === 'Identifier'
          ? callee.name
          : callee?.type === 'MemberExpression' && !callee.computed
          ? callee.property?.name
          : undefined;
      if (fn !== 'addColors' && fn !== 'addColorModes') return;
      const found = new Set<string>();
      for (const arg of node.arguments ?? []) {
        if (arg.type === 'ObjectExpression') walkKeys(arg, found);
      }
      if (found.size === 0) return;
      const roleKeys = [...found].filter((k) => manifest.roles.includes(k));
      const oldKeysFound = [...found].filter((k) => !roleKeys.includes(k));
      const quote = (keys: string[]) => keys.map((k) => `'${k}'`).join(', ');
      const sentences = [`${fn} sets ${quote([...found])}.`];
      if (roleKeys.length > 0) {
        sentences.push(
          roleKeys.length > 1
            ? 'Those roles are replaced in every mode, so each surface that uses them changes.'
            : 'That role is replaced in every mode, so each surface that uses it changes.'
        );
      }
      if (oldKeysFound.length > 0) {
        sentences.push(
          oldKeysFound.length > 1
            ? 'Those are old color names, not roles.'
            : 'That is an old color name, not a role.'
        );
      }
      /*
        A role key in addColors also replaces that role in light mode, so
        renaming it isn't the only fix: it can move into the dark mode.
      */
      if (fn === 'addColors' && roleKeys.length > 0) {
        sentences.push(
          "Use a name that isn't a role, or move the value into the dark mode in addColorModes, then delete this comment."
        );
      } else {
        sentences.push(
          found.size > 1
            ? 'Rename the keys, then delete this comment.'
            : 'Rename the key, then delete this comment.'
        );
      }
      const message = sentences.join(' ');
      warn(node, message);
      /*
        The marker goes in front of the dot, so each call in a chain gets its
        own; the chain's start would be shared by all of them.
      */
      const anchor =
        callee?.type === 'MemberExpression'
          ? source.lastIndexOf('.', callee.property.start)
          : node.start;
      if (!markedBefore(source, anchor)) {
        push({
          start: anchor,
          end: anchor,
          text: `/* ${MARK} ${message} */ `,
        });
      }
    });

    if (local.size === 0) return edits;

    /* `{ percipioTheme }` keeps its key: `{ percipioTheme: gamutTheme }`. */
    root.find(j.Node).forEach((p) => {
      const node = p.node as unknown as Node;
      if (
        (node.type === 'ObjectProperty' || node.type === 'Property') &&
        node.shorthand &&
        node.value?.type === 'Identifier' &&
        local.has(node.value.name)
      ) {
        push({
          start: node.start,
          end: node.end,
          text: `${node.value.name}: ${local.get(node.value.name)}`,
        });
      }
    });

    root.find(j.Identifier).forEach((p) => {
      const id = p.node as unknown as Node;
      const to = local.get(id.name);
      if (!to || inImports(id) || inRemoved(id)) return;
      const parent = p.parent?.node as Node | undefined;
      /* A shorthand `{ percipioTheme }` was rewritten whole above. */
      if (
        parent &&
        (parent.type === 'ObjectProperty' || parent.type === 'Property') &&
        parent.shorthand
      ) {
        return;
      }
      if (!isReference(p)) return;
      push({ start: id.start, end: id.end, text: to });
    });

    return edits;
  },
};

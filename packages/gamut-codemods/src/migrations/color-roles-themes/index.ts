import type { Edit, SpliceMigration } from '../../lib/types';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';
import { staleMark } from '../color-roles/cssVars';

/*
  The old themes' names → the themes that replace them, wherever they're
  imported from gamut-styles:

  - `coreTheme` → `codecademyTheme`, its rebuild on the color roles.
  - `percipioTheme`, `adminTheme`, `platformTheme` and `lxStudioTheme` →
    `gamutTheme`. They're removed, and `gamutTheme` is the default theme.
  - Every old theme type (`CoreTheme`, `PercipioTheme`, …) → `GamutTheme`,
    which types every theme, and each `*ThemeShape` → `GamutThemeShape`.

  An aliased import (`percipioTheme as theme`) only has its imported name
  changed. An unaliased one is renamed everywhere the file uses it. Two old
  names that land on one new name (`adminTheme` and `percipioTheme`) would
  import it twice, so the second import is dropped.
*/

const OLD_THEMES: Record<string, 'gamut' | 'codecademy'> = {
  core: 'codecademy',
  percipio: 'gamut',
  admin: 'gamut',
  platform: 'gamut',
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

interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: any;
}

export const colorRolesThemes: SpliceMigration<ColorRolesManifest> = {
  name: 'color-roles-themes',
  kind: 'splice',
  description:
    'Rename the old themes to the themes that replace them: coreTheme to codecademyTheme, the rest to gamutTheme.',
  edits({ j, root, source, note }) {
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
    const specifiers = imports.flatMap((decl) =>
      (decl.specifiers ?? []).filter((s: Node) => s.type === 'ImportSpecifier')
    );
    /* Names the file already binds from gamut-styles and keeps. */
    const bound = new Set<string>(
      specifiers
        .filter((s: Node) => !RENAMES[s.imported?.name])
        .map((s: Node) => s.local?.name)
    );

    for (const decl of imports) {
      const specs: Node[] = decl.specifiers ?? [];
      const dropped = new Set<Node>();
      for (const spec of specs) {
        if (spec.type !== 'ImportSpecifier') continue;
        const name: string = spec.imported?.name;
        const to = RENAMES[name];
        if (!to) continue;
        note('color-roles:themes');
        const aliased = spec.local?.name !== name;
        if (!aliased) local.set(name, to);
        const binds = aliased ? spec.local.name : to;
        if (bound.has(binds)) {
          dropped.add(spec);
          continue;
        }
        bound.add(binds);
        /* An earlier run's comment on `CoreTheme`, which this run resolves. */
        const stale = staleMark(source, spec.start, name);
        if (stale) push({ ...stale, text: '' });
        push({ start: spec.imported.start, end: spec.imported.end, text: to });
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
      if (!to) return;
      if (imports.some((d) => id.start >= d.start && id.end <= d.end)) return;
      const parent = p.parent?.node as Node | undefined;
      /* `x.percipioTheme` and `{ percipioTheme: … }` name something else. */
      if (
        parent &&
        (parent.type === 'MemberExpression' ||
          parent.type === 'OptionalMemberExpression') &&
        parent.property === p.node &&
        !parent.computed
      ) {
        return;
      }
      if (
        parent &&
        (parent.type === 'ObjectProperty' || parent.type === 'Property') &&
        parent.key === p.node &&
        !parent.computed
      ) {
        return;
      }
      push({ start: id.start, end: id.end, text: to });
    });

    return edits;
  },
};

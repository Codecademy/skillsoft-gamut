import { paletteAdvice } from '../../presets/color-roles/decisions';
import type {
  ColorAlias,
  ColorRolesManifest,
} from '../../presets/color-roles/manifest';
import { isAutomatic } from '../../presets/color-roles/manifest';

export const MARK = 'color-roles:';

/* "'background' splits into surface-raised | surface-default. <rule>" */
export const describe = (name: string, { kind, to, rule }: ColorAlias) => {
  const roles = to.join(' | ');
  const what =
    kind === 'split'
      ? `splits into ${roles}`
      : kind === 'retire'
      ? `is retired${roles ? ` (closest: ${roles})` : ''}`
      : 'is pending';
  return `'${name}' ${what}. ${rule}`;
};

/* The same, safe inside a block comment. */
export const commentText = (name: string, alias: ColorAlias) =>
  `/* ${MARK} ${describe(name, alias).replace(/\*\//g, '* /')} */ `;

/* The color-roles comment right before `at`: where it opens, and its text. */
const markBefore = (text: string, at: number) => {
  const before = text.slice(0, at).trimEnd();
  if (!before.endsWith('*/')) return null;
  const open = before.lastIndexOf('/*');
  if (open === -1 || !before.slice(open).includes(MARK)) return null;
  return { start: open, text: before.slice(open) };
};

/* Already marked by an earlier run: a color-roles comment right before `at`. */
export const markedBefore = (text: string, at: number) =>
  markBefore(text, at) !== null;

/*
  A comment an earlier run left for `name` at `at`, when this run replaces
  the name: the range to delete, from the comment up to `at`. A run with a
  newer manifest can resolve a name an older one only marked, and the stale
  comment would otherwise stay in the leftovers report.
*/
export const staleMark = (text: string, at: number, name: string) => {
  const mark = markBefore(text, at);
  return mark?.text.includes(`'${name}'`)
    ? { start: mark.start, end: at }
    : null;
};

/*
  An old color variable: `--color-<name>`. The rewritten name is `--color-<role>`,
  and no role is also an old name, so a second run leaves it alone.
*/
const OLD_VAR = /--color-([A-Za-z0-9][\w-]*)/g;

export const mentionsOldVar = (text: string) =>
  /--color-[A-Za-z0-9]/.test(text);

export interface VarHit {
  /* Offset of `--color-…` in the text. */
  at: number;
  name: string;
  /* The role it becomes, for renames and merges. */
  role?: string;
  /* Design's row, for splits, retirements and pending names. */
  alias?: ColorAlias;
  /* An old palette color (navy-800): no role replaces it by name. */
  palette?: boolean;
}

/* Every old color variable in `text` the manifest knows about. */
export const findOldVars = (
  text: string,
  manifest: ColorRolesManifest
): VarHit[] => {
  const palette = new Set(manifest.oldPalette);
  const hits: VarHit[] = [];
  for (const m of text.matchAll(OLD_VAR)) {
    const name = m[1];
    const alias = manifest.aliases[name];
    if (alias) {
      hits.push(
        isAutomatic(alias)
          ? { at: m.index, name, role: alias.to[0] }
          : { at: m.index, name, alias }
      );
    } else if (palette.has(name)) {
      hits.push({ at: m.index, name, palette: true });
    }
  }
  return hits;
};

/*
  `name` is as the person wrote it (`navy`, or `--color-navy` in a stylesheet);
  `where` says what the name was used as (`the \`bg\` prop`), since the same
  palette name can be a fill in one place and text in another.
*/
export const paletteMessage = (name: string, where: string) =>
  `'${name}' is an old palette color with no role of its own, used as ${where}. ${
    paletteAdvice(name.replace(/^--color-/, ''), where) ??
    "Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS)."
  }`;

/* The same, as a comment for a person. Safe inside a block comment. */
export const paletteComment = (name: string, where: string) =>
  `/* ${MARK} ${paletteMessage(name, where).replace(/\*\//g, '* /')} */ `;

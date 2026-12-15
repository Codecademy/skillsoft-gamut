import type { FileMigration } from '../../lib/types';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';

/*
  `gamut plugin install` and `update` no longer take `--theme` or `--force`
  (gamut ships no DESIGN.md files). Scripts, CI config and docs that pass
  them are rewritten. Only the flags after the subcommand on the same line
  are touched.
*/

const SUBCOMMAND = /\bgamut\s+plugin\s+(?:install|update)\b/;
/* A value ends at whitespace or at the quote, backtick or bracket around it. */
const THEME_FLAG = /\s--theme(?:=|\s+)(?:"[^"]*"|'[^']*'|[^\s"'`)\]}]+)/g;
const FORCE_FLAG = /\s--force(?=[\s"'`)\]}]|$)/g;
const SOURCE = /\.(m?[jt]sx?|c[jt]s|css|scss|less)$/;

const fixLine = (line: string, warn: (message: string) => void): string => {
  const match = SUBCOMMAND.exec(line);
  if (!match) return line;
  const head = line.slice(0, match.index + match[0].length);
  const tail = line.slice(head.length);
  const theme = [...tail.matchAll(THEME_FLAG)].map((m) => m[0].trim());
  const fixed = tail.replace(THEME_FLAG, '').replace(FORCE_FLAG, '');
  if (theme.length > 0) {
    warn(
      `\`${theme.join(
        ' '
      )}\` removed from \`gamut plugin\`: it no longer takes --theme, because gamut ships no DESIGN.md files. Check the command still installs what the team needs.`
    );
  }
  return head + fixed;
};

export const pluginFlags: FileMigration<ColorRolesManifest> = {
  name: 'color-roles-plugin-flags',
  kind: 'file',
  description:
    'Drop --theme and --force from `gamut plugin install` and `update`, which no longer take them.',
  appliesTo: (file) => !SOURCE.test(file),
  run({ source, warn, note }) {
    let changed = false;
    const out = source.split('\n').map((line) => {
      const next = fixLine(line, (message) => {
        warn(message);
        note('color-roles:plugin-flags');
      });
      if (next !== line) changed = true;
      return next;
    });
    return changed ? out.join('\n') : null;
  },
};

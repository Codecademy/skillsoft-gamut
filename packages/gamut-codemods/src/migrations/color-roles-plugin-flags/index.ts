import { SKIP_FILES } from '../../lib/leftovers';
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
/*
  The subcommand's arguments: up to a separator (&&, ||, ;, |, &) or a quote
  or backtick that closes the string holding the command. A quoted --theme
  value is taken whole, so its quotes don't end the arguments early.
*/
const ARGUMENTS =
  /^(?:\s--theme(?:=|\s+)(?:"[^"]*"|'[^']*'|[^\s"'`)\]}]+)|[^&|;\n"'`])*/;
const SOURCE = /\.(m?[jt]sx?|c[jt]s|css|scss|less)$/;

/* Each subcommand on the line gets its own arguments, bounded as above. */
const COMMANDS = new RegExp(SUBCOMMAND.source, 'g');

const fixLine = (line: string, warn: (message: string) => void): string => {
  const commands = COMMANDS;
  commands.lastIndex = 0;
  let out = '';
  let copied = 0;
  let match: RegExpExecArray | null;
  while ((match = commands.exec(line))) {
    const argsStart = match.index + match[0].length;
    const args = ARGUMENTS.exec(line.slice(argsStart))?.[0] ?? '';
    const argsEnd = argsStart + args.length;
    const theme = [...args.matchAll(THEME_FLAG)].map((m) => m[0].trim());
    const forced = [...args.matchAll(FORCE_FLAG)].map((m) => m[0].trim());
    const fixed = args.replace(THEME_FLAG, '').replace(FORCE_FLAG, '');
    if (theme.length > 0) {
      warn(
        `\`${theme.join(
          ' '
        )}\` removed from \`gamut plugin\`: it no longer takes --theme, because gamut ships no DESIGN.md files. Check the command still installs what the team needs.`
      );
    }
    if (forced.length > 0) {
      warn(
        '`--force` removed from `gamut plugin`: it no longer takes --force. Check the command still installs what the team needs.'
      );
    }
    out += line.slice(copied, argsStart) + fixed;
    copied = argsEnd;
    commands.lastIndex = argsEnd;
  }
  return out + line.slice(copied);
};

export const pluginFlags: FileMigration<ColorRolesManifest> = {
  name: 'color-roles-plugin-flags',
  kind: 'file',
  description:
    'Drop --theme and --force from `gamut plugin install` and `update`, which no longer take them.',
  /* Changelogs and lockfiles are history and generated, so they stay as they are. */
  appliesTo: (file) => !SOURCE.test(file) && !SKIP_FILES.test(file),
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

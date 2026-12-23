import type { FileMigration } from '../../lib/types';
import { applyEdits } from '../../lib/run-source';
import { refreshEdits } from '../color-roles-refresh/refresh';
import {
  cssPropertyBefore,
  paletteDefault,
} from '../../presets/color-roles/decisions';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';
import {
  commentText,
  describe,
  findOldVars,
  markedBefore,
  mentionsOldVar,
  paletteComment,
  paletteMessage,
  staleMark,
} from '../color-roles/cssVars';

/*
  Old color variables in stylesheets: `var(--color-text)` in .css, .scss and
  .less. The type check can't see these, so this is the only place they're
  caught.

  - Renames and merges become `--color-<role>`.
  - Splits, retirements and pending names stay, with a
    `/* color-roles: … *\/` comment carrying design's rule in front of them.
    The preset's leftovers report lists every one by file and line.
  - Old palette colors (`--color-navy-800`) take a default from
    decisions.ts when the property they're the value of says what they're
    for (`color`, `background`, `border-color`). Otherwise they're marked
    like the splits.

  Indented-syntax .sass isn't rewritten: its comment rules differ, so a
  comment mid-value could break the file.
*/
/* The 1-based line a character offset falls on. */
const lineOf = (source: string, at: number) =>
  source.slice(0, at).split('\n').length;

export const colorRolesStylesheets: FileMigration<ColorRolesManifest> = {
  name: 'color-roles-stylesheets',
  kind: 'file',
  description:
    'Rename old `--color-*` variables in stylesheets; mark the ones a person has to pick.',
  appliesTo: (file) => /\.(css|scss|less)$/.test(file),
  run({ source: original, manifest, warn, note }) {
    const source = applyEdits(original, refreshEdits(original));
    const done = (text: string) => (text === original ? null : text);
    if (!mentionsOldVar(source)) return done(source);
    const hits = findOldVars(source, manifest);
    if (hits.length === 0) return done(source);

    let out = '';
    let last = 0;
    for (const hit of hits) {
      const from = last;
      out += source.slice(last, hit.at);
      last = hit.at;
      /* In front of the `var(` the variable sits in, if there is one. */
      const varAt = source.lastIndexOf('var(', hit.at);
      const at =
        varAt !== -1 && source.slice(varAt + 4, hit.at).trim() === ''
          ? varAt
          : hit.at;
      const property = hit.palette
        ? cssPropertyBefore(source.slice(0, hit.at))
        : undefined;
      const where = property
        ? `a CSS variable for \`${property}\``
        : 'a CSS variable';
      const role =
        hit.role ?? (hit.palette ? paletteDefault(hit.name, where) : null);
      if (role) {
        /* An earlier run's comment for this name goes with it. */
        const stale = staleMark(source, at, hit.name);
        if (stale && stale.start >= from) {
          out =
            out.slice(0, out.length - (hit.at - stale.start)) +
            source.slice(stale.end, hit.at);
        }
        out += `--color-${role}`;
        last = hit.at + `--color-${hit.name}`.length;
        if (!hit.role) note('color-roles:palette-default');
      } else if (hit.alias || hit.palette) {
        const cssName = `--color-${hit.name}`;
        const comment = hit.alias
          ? commentText(hit.name, hit.alias)
          : paletteComment(hit.name, where);
        if (!markedBefore(source, at)) {
          out =
            out.slice(0, out.length - (hit.at - at)) +
            comment +
            source.slice(at, hit.at);
        }
        if (hit.alias) {
          warn(describe(hit.name, hit.alias), lineOf(source, hit.at));
          note('color-roles:manual');
        } else {
          warn(paletteMessage(cssName, where), lineOf(source, hit.at));
          note('color-roles:palette');
        }
      }
    }
    out += source.slice(last);
    note('color-roles:stylesheets');
    return done(out);
  },
};

/* eslint-disable no-console -- a script; stdout is the interface. */
/*
  Regenerates src/presets/color-roles/aliases.ts from design's migration map,
  @skillsoft/gamut-system src/migration.ts (TOKEN_MAP) and src/roles.ts (ROLES).

  Only the rename, merge, split and retire rows become aliases. The fill,
  icon, border and text rows are per-component guidance; components.ts keeps
  those by hand. The old palette names come from old-palette.json, a one-time
  snapshot: the old themes are gone from gamut-styles, so nothing can rebuild it.

  Run from packages/gamut-codemods:

    ../../node_modules/.bin/jiti scripts/gen-color-roles.ts [--out <file>]

  Without --out it writes aliases.ts. Then run prettier on the output.
*/
import fs from 'node:fs';
import path from 'node:path';

import { TOKEN_MAP } from '../../gamut-system/src/migration';
import { ROLES } from '../../gamut-system/src/roles';

const ALIAS_KINDS = new Set(['rename', 'merge', 'split', 'retire']);
const PKG = path.resolve(__dirname, '..');
const DEFAULT_OUT = path.join(PKG, 'src/presets/color-roles/aliases.ts');

const outFlag = process.argv.indexOf('--out');
const out =
  outFlag === -1 ? DEFAULT_OUT : path.resolve(process.argv[outFlag + 1]);

const oldPalette: string[] = JSON.parse(
  fs.readFileSync(
    path.join(PKG, 'src/presets/color-roles/old-palette.json'),
    'utf8'
  )
);

/* surface-current is a target (ColorMode sets it) but not a role; list it after surface-raised. */
const withCurrent = (tokens: string[]) =>
  tokens.flatMap((t) =>
    t === 'surface-raised' ? [t, 'surface-current'] : [t]
  );

const aliasRows = TOKEN_MAP.filter((m) => ALIAS_KINDS.has(m.kind));
const rows = aliasRows
  .map(
    (m) =>
      `  ${JSON.stringify(m.legacy)}: {\n    kind: '${
        m.kind
      }',\n    to: ${JSON.stringify(m.to)},\n    rule: ${JSON.stringify(
        m.rule
      )},\n  },`
  )
  .join('\n');
const roles = withCurrent(ROLES.map((r) => r.token));

fs.writeFileSync(
  out,
  `import type { ColorAlias, ColorRolesManifest } from './manifest';

/*
  Generated from design's migration map: @skillsoft/gamut-system
  src/migration.ts (TOKEN_MAP), rename, merge, split and retire rows only.
  Regenerate with scripts/gen-color-roles.ts in gamut-codemods; don't edit
  rows by hand.
*/
export const aliases: Record<string, ColorAlias> = {
${rows}
};

/*
  Every role the generated system has (gamut-system src/roles.ts), plus
  \`surface-current\`, which ColorMode sets, so the manifest test can check
  targets.
*/
export const roles: ColorRolesManifest['roles'] = ${JSON.stringify(roles)};

/*
  Every palette name the old themes define (core, admin, platform, percipio,
  lxStudio) that isn't an alias, from old-palette.json. No role replaces them
  by name; design maps them per component.
*/
export const oldPalette: ColorRolesManifest['oldPalette'] = ${JSON.stringify(
    oldPalette
  )};
`
);
console.log(
  `${aliasRows.length} aliases, ${roles.length} roles, ${oldPalette.length} old palette names -> ${out}`
);

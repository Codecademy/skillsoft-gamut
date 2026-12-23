/* eslint-disable no-console -- a script; stdout is the interface. */
/*
  Regenerates src/presets/color-roles/componentMap.ts from design's component
  map, COMPONENTS in @skillsoft/gamut-system src/migration.ts, so the package
  ships the role for each component slot.

  Run from packages/gamut-codemods:

    ../../node_modules/.bin/jiti scripts/gen-component-map.ts [--check] [--out <file>]

  --check writes nothing and exits 1 when the checked-in file is out of date.
  The output is formatted with prettier.
*/
import fs from 'node:fs';
import path from 'node:path';

import prettier from 'prettier';

import { COMPONENTS } from '../../gamut-system/src/migration';

const PKG = path.resolve(__dirname, '..');
const DEFAULT_OUT = path.join(PKG, 'src/presets/color-roles/componentMap.ts');

const args = process.argv.slice(2);
const check = args.includes('--check');
const outFlag = args.indexOf('--out');
const out = outFlag === -1 ? DEFAULT_OUT : path.resolve(args[outFlag + 1]);

const generated = `/*
  Generated from design's component map: COMPONENTS in @skillsoft/gamut-system
  src/migration.ts. Each component's variants and the role for each slot.
  Regenerate with scripts/gen-component-map.ts in gamut-codemods; don't edit
  it by hand.
*/
export interface ComponentSlot {
  slot: string;
  kind: 'fill' | 'text' | 'icon' | 'border' | 'veil';
  legacy: string;
  role: string;
  note?: string;
  knockout?: boolean;
}

export interface ComponentVariant {
  name: string;
  legacyName?: string;
  slots: ComponentSlot[];
  on?: string;
}

export interface ComponentMapping {
  id: string;
  name: string;
  summary: string;
  variants: ComponentVariant[];
  shared?: ComponentSlot[];
  open?: string[];
}

export const componentMap: ComponentMapping[] = ${JSON.stringify(
  COMPONENTS,
  null,
  2
)};
`;

(async () => {
  const source = await prettier.format(generated, {
    parser: 'typescript',
    ...(await prettier.resolveConfig(out)),
  });

  if (check) {
    const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (current !== source) {
      console.error(`${out} is out of date; run scripts/gen-component-map.ts`);
      process.exit(1);
    }
    console.log(`${out} is up to date`);
  } else {
    fs.writeFileSync(out, source);
    console.log(`${COMPONENTS.length} components -> ${out}`);
  }
})();

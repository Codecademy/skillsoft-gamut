/* eslint-disable no-console -- a script; stdout is the interface. */
/*
  Regenerates src/presets/color-roles/componentMap.ts from design's component
  map, COMPONENTS in @skillsoft/gamut-system src/migration.ts, so the package
  ships the role for each component slot.

  Run from packages/gamut-codemods:

    ../../node_modules/.bin/jiti scripts/gen-component-map.ts [--check] [--out <file>]

  --check writes nothing and exits 1 when the checked-in file is out of date.
*/
import path from 'node:path';

import { COMPONENTS } from '../../gamut-system/src/migration';

import { PKG, parseArgs, writeGenerated } from './lib/generate';

const DEFAULT_OUT = path.join(PKG, 'src/presets/color-roles/componentMap.ts');
const { out, check } = parseArgs(process.argv, DEFAULT_OUT);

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

writeGenerated(generated, {
  out,
  check,
  regenerate: 'scripts/gen-component-map.ts',
}).then(() => {
  if (!check) console.log(`${COMPONENTS.length} components -> ${out}`);
});

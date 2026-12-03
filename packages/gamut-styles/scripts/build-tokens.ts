/* eslint-disable no-console -- CLI script; the console is its output. */
/*
 * Brand → DTCG token files → tokens.css (via Style Dictionary) + TS constants.
 *
 *   yarn workspace @skillsoft/gamut-styles build:tokens
 *
 * Output lands in src/tokens/generated/ and is checked in, so the theme and
 * the package build don't need the generator (or culori) at runtime. The
 * generator itself lives in src/colorSystem/build.ts, shared with the test
 * that fails when these files drift.
 */
import { join } from 'node:path';

import { skillsoftBrand } from '../src/colorSystem/brands/skillsoft';
import { buildTokens } from '../src/colorSystem/build';
import { validateMigration } from '../src/colorSystem/migration';
import { createColorSystem } from '../src/colorSystem/system';
import { validate } from '../src/colorSystem/validate';

const OUT = join(__dirname, '../src/tokens/generated');

const main = async () => {
  const system = createColorSystem(skillsoftBrand);

  const failed = [...validate(system), ...validateMigration(system)].filter(
    (c) => !c.pass
  );
  if (failed.length) {
    throw new Error(
      `refusing to emit; failed checks:\n${failed
        .map((c) => `  ${c.name}: ${c.worst} at ${c.at}`)
        .join('\n')}`
    );
  }

  await buildTokens(system, OUT);
  console.log(`wrote ${OUT}`);
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

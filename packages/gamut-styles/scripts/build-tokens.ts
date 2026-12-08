/* eslint-disable no-console -- CLI script; the console is its output. */
/*
 * Theme → DTCG token files → tokens.css (via Style Dictionary) + TS constants.
 *
 *   yarn workspace @skillsoft/gamut-styles build:tokens
 *
 * Output lands in src/tokens/generated/ and is checked in, so the theme and
 * the package build don't need the generator (or culori) at runtime. The
 * generator lives in src/colorSystem/build.ts, shared with the test that
 * fails when these files drift.
 */
import { join } from 'node:path';

import { buildTokens } from '../src/colorSystem/build';

const OUT = join(__dirname, '../src/tokens/generated');

buildTokens(OUT)
  .then(() => console.log(`wrote ${OUT}`))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

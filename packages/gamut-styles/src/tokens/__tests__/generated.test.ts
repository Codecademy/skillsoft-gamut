import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { colorThemes, tokensCss } from '..';

/*
  The generated folders are what @skillsoft/gamut-system writes for gamut's
  own themes today, tokens.css round-trip and every check included. A
  subprocess because Style Dictionary is ESM-only and Jest can't load it.
*/
describe('generated tokens', () => {
  it('are current — run `yarn workspace @skillsoft/gamut-styles build:tokens`', () => {
    const result = spawnSync(
      process.execPath,
      [
        join(dirname(require.resolve('jiti/package.json')), 'lib/jiti-cli.mjs'),
        join(__dirname, '../../../scripts/build-tokens.ts'),
        '--check',
      ],
      { encoding: 'utf8' }
    );
    expect(`${result.stdout}${result.stderr}`).toContain(
      'generated tokens are current'
    );
    expect(result.status).toBe(0);
  }, 120000);

  /* Each theme carries its own colors, and no other theme's. */
  it.each(Object.entries(colorThemes))(
    '%s ships only itself',
    (name, values) => {
      const named = [
        ...values.tokensCss.matchAll(/data-gamut-theme="(\w+)"/g),
      ].map((m) => m[1]);
      expect(new Set(named)).toEqual(new Set([name]));
      expect(values.colorTheme.name).toBe(name);
    }
  );

  it('exports the default theme at the top level', () => {
    expect(tokensCss).toBe(colorThemes.gamut.tokensCss);
  });
});

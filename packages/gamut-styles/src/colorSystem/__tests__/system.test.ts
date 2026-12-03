import { readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { tokensCss } from '../../tokens/generated/tokensCss';
import { skillsoftBrand } from '../brands/skillsoft';
import { buildTokens, GENERATED_FILES } from '../build';
import { generateTokensCss } from '../css';
import { toTsModule } from '../emit';
import { validateMigration } from '../migration';
import { createColorSystem } from '../system';
import { validate } from '../validate';

/* The full report, including the tokens.css round-trip, is `yarn validate:tokens`. */
describe('color system', () => {
  const system = createColorSystem(skillsoftBrand);
  const readGenerated = (file: string) =>
    readFileSync(join(__dirname, '../../tokens/generated', file), 'utf8');

  it.each(
    [...validate(system), ...validateMigration(system)].filter(
      (c) => !c.reported
    )
  )('$name', (check) => {
    expect(check.worst).toBeGreaterThanOrEqual(check.floor);
  });

  it('generated values are current — run `yarn build:tokens`', () => {
    expect(readGenerated('values.ts')).toBe(toTsModule(system));
  });

  it('tokensCss is tokens.css — run `yarn build:tokens`', () => {
    expect(tokensCss).toBe(readGenerated('tokens.css'));
  });

  it('tokens.css is what the CSS generator emits — run `yarn build:tokens`', async () => {
    expect(await generateTokensCss(system)).toBe(readGenerated('tokens.css'));
  });

  /* Regenerates everything and compares, so a generator change without a rebuild fails here. */
  it('checked-in generated files match the generator — run `yarn build:tokens`', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'gamut-tokens-'));
    try {
      await buildTokens(system, dir);
      for (const file of GENERATED_FILES) {
        const [fresh, checkedIn] = await Promise.all([
          readFile(join(dir, file), 'utf8'),
          readFile(join(__dirname, '../../tokens/generated', file), 'utf8'),
        ]);
        expect(checkedIn, file).toBe(fresh);
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('derives a tier 1 brand from one hue', () => {
    const tenant = createColorSystem({ name: 'tenant', hues: { primary: 45 } });
    expect(tenant.brand.tier).toBe(1);
    expect(tenant.brand.hues['neutral-dark']).toBe(53.3);
    expect(
      [...validate(tenant), ...validateMigration(tenant)].every((c) => c.pass)
    ).toBe(true);
  });
});

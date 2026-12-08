import { readFileSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { tokensCss } from '../../tokens/generated/tokensCss';
import { buildTokens } from '../build';
import { generateTokensCss } from '../css';
import { toTsModule } from '../emit';
import { validateMigration } from '../migration';
import { createColorSystem } from '../system';
import { THEME_INPUTS } from '../themes';
import { codecademyThemeInput } from '../themes/codecademy';
import { gamutThemeInput } from '../themes/gamut';
import { validate } from '../validate';

/* The full report, including the tokens.css round-trip, is `yarn validate:tokens`. */
/* Every file under `dir`, as sorted paths relative to it. */
const listFiles = async (dir: string, prefix = ''): Promise<string[]> => {
  const files: string[] = [];
  for (const entry of await readdir(join(dir, prefix), {
    withFileTypes: true,
  })) {
    const rel = join(prefix, entry.name);
    files.push(...(entry.isDirectory() ? await listFiles(dir, rel) : [rel]));
  }
  return files.sort();
};

describe('color system', () => {
  const system = createColorSystem(gamutThemeInput);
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
    expect(await generateTokensCss(THEME_INPUTS.map(createColorSystem))).toBe(
      readGenerated('tokens.css')
    );
  });

  /* Regenerates everything and compares, so a generator change without a rebuild fails here. */
  it('checked-in generated files match the generator — run `yarn build:tokens`', async () => {
    const generated = join(__dirname, '../../tokens/generated');
    const dir = await mkdtemp(join(tmpdir(), 'gamut-tokens-'));
    try {
      await buildTokens(dir);
      const fresh = await listFiles(dir);
      expect(await listFiles(generated)).toEqual(fresh);
      for (const file of fresh) {
        expect(readGenerated(file), file).toBe(
          await readFile(join(dir, file), 'utf8')
        );
      }
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('derives a tier 1 theme from one hue', () => {
    const tenant = createColorSystem({ name: 'tenant', hues: { primary: 45 } });
    expect(tenant.themeInput.tier).toBe(1);
    expect(tenant.themeInput.hues['neutral-dark']).toBe(53.3);
    expect(
      [...validate(tenant), ...validateMigration(tenant)].every((c) => c.pass)
    ).toBe(true);
  });

  /* Sandbox D1: only a hex's hue is kept; its distance is reported. */
  it('keeps the hue of a supplied hex and reports how far it lands', () => {
    const tenant = createColorSystem({
      name: 'tenant',
      hues: { primary: '#3A10E5' },
    });
    expect(tenant.themeInput.hues.primary).toBe(274.1);
    expect(tenant.themeInput.derived.accent).toBe('held at the gamut default');

    const { hex, nearest, deltaE } = tenant.themeInput.sources!.primary!;
    expect(hex).toBe('#3a10e5');
    expect(tenant.palette[`palette-primary-${nearest}`].hex).not.toBe(hex);
    expect(deltaE).toBeGreaterThan(0);
  });

  it('applies palette and role overrides, and still measures them', () => {
    const ocd = createColorSystem(codecademyThemeInput);
    expect(ocd.palette['palette-accent-300'].hex).toBe('#ffd300');
    expect(ocd.themeInput.sources!.accent!.deltaE).toBe(0);
    /* Navy and beige aren't pinned: their generated steps are used as is. */
    expect(ocd.palette['palette-neutral-dark-1100'].hex).not.toBe('#10162f');
    expect(ocd.themeInput.sources!['neutral-dark']!.deltaE).toBeGreaterThan(0);
    expect(ocd.roles.dark['action-primary'].key).toBe('palette-accent-300');
    /* Light mode isn't overridden. */
    expect(ocd.roles.light['action-primary'].key).toBe('palette-primary-800');
    expect(
      [...validate(ocd), ...validateMigration(ocd)].every((c) => c.pass)
    ).toBe(true);
  });

  /* Design's shadow roles (sandbox df33b47): key and ambient, per mode. */
  it('draws shadows in the dark neutral in light mode and black in dark', () => {
    expect(system.roles.light['shadow-key'].key).toBe(
      'palette-neutral-dark-1100-a16'
    );
    expect(system.roles.dark['shadow-key'].key).toBe('black-a32');
    expect(system.roles.light['shadow-ambient'].alpha).toBe(0.12);
    expect(system.roles.dark['shadow-ambient'].alpha).toBe(0.24);
    expect(system.roles.light['shadow-scrim'].key).toBe('black-a60');
  });

  /* The Codecademy theme's hard offset has no soft layer. */
  it('lets a role override set alpha, and emits the value it introduces', () => {
    const ocd = createColorSystem(codecademyThemeInput);
    expect(ocd.roles.light['shadow-ambient'].alpha).toBe(0);
    expect(ocd.roles.dark['shadow-ambient'].key).toBe('black-a0');
    /* A bare ref keeps the role's alpha; only shadow-ambient changes. */
    expect(ocd.roles.light['shadow-key'].alpha).toBe(0.16);
    expect(tokensCss).toContain('--color-palette-neutral-dark-1100-a0:');
    expect(system.roles.light['shadow-ambient'].alpha).toBe(0.12);
  });

  it('moves a gradient to another slot for one theme only', () => {
    const slots = (system: ReturnType<typeof createColorSystem>) =>
      system.gradients.light['surface-brand'].circles.map((c) =>
        typeof c.ref === 'string' ? c.ref : c.ref.slot
      );
    const ocd = createColorSystem(codecademyThemeInput);
    expect(slots(ocd)).toEqual(['accent-alt', 'primary']);
    expect(
      ocd.gradients.dark['surface-brand'].circles.map((c) => c.ref)
    ).toEqual([
      { slot: 'accent-alt', grade: 900 },
      { slot: 'primary', grade: 900 },
    ]);
    expect(slots(createColorSystem(gamutThemeInput))).toEqual([
      'accent',
      'primary',
    ]);
    const ocdLight = tokensCss
      .split('[data-gamut-theme="codecademy"][data-color-mode="light"] {')[1]
      .split('}')[0];
    expect(ocdLight).toContain(
      '--gradient-surface-brand: radial-gradient(circle calc(0.85 * 100cqw) at 100% -5%, color-mix(in oklab, var(--color-palette-accent-alt-300)'
    );
  });

  it('refuses an override it cannot place', () => {
    const theme = (overrides: object) => () =>
      createColorSystem({ name: 'x', hues: { primary: 45 }, overrides });
    expect(
      theme({
        roles: { dark: { 'action-primry': { slot: 'accent', grade: 300 } } },
      })
    ).toThrow('no role action-primry');
    expect(theme({ palette: { 'primary-150': '#000000' } })).toThrow(
      'no palette rung primary-150'
    );
    expect(
      theme({ gradients: { 'text-default': { accent: 'primary' } } })
    ).toThrow('no gradient role text-default');
    expect(
      theme({ gradients: { 'surface-brand': { accent: 'acent' } } })
    ).toThrow('surface-brand moves accent to acent');
  });
});

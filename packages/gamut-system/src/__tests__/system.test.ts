import { describe, expect, it } from 'vitest';

import { gradientCssVars, toDtcgMode, toDtcgPalette } from '../emit';
import { validateMigration } from '../migration';
import { ROLE_TOKENS, ROLES } from '../roles';
import { createColorSystem } from '../system';
import { codecademyThemeInput } from '../themes/codecademy';
import { gamutThemeInput } from '../themes/gamut';
import { validate } from '../validate';

/*
  Generating a theme's files, tokens.css round-trip included, is covered end
  to end in cli.test.ts. The full report for gamut's own themes is
  `yarn workspace @skillsoft/gamut-styles validate:tokens`.
*/
describe('color system', () => {
  const system = createColorSystem(gamutThemeInput);

  it.each(
    [...validate(system), ...validateMigration(system)].filter(
      (c) => !c.reported
    )
  )('$name', (check) => {
    expect(check.worst).toBeGreaterThanOrEqual(check.floor);
  });

  /* RoleToken types theme overrides; it has to name exactly the real roles. */
  it('lists every role in ROLE_TOKENS, in order', () => {
    expect(ROLES.map((r) => r.token)).toEqual([...ROLE_TOKENS]);
  });

  it('derives a tier 1 theme from one hue', () => {
    const tenant = createColorSystem({ name: 'tenant', hues: { primary: 45 } });
    expect(tenant.themeInput.tier).toBe(1);
    expect(tenant.themeInput.hues['neutral-dark']).toBe(53.3);
    expect(
      [...validate(tenant), ...validateMigration(tenant)].every((c) => c.pass)
    ).toBe(true);
  });

  /* Only a hex's hue is kept; its distance is reported. */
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

  /* Design's shadow roles: key and ambient, per mode. */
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
    /* The hard offset is solid ink: text-default's color, white in dark. */
    expect(ocd.roles.light['shadow-key'].key).toBe(
      'palette-neutral-dark-1000-a100'
    );
    expect(ocd.roles.dark['shadow-key'].key).toBe('white-a100');
    expect(
      (toDtcgPalette(ocd).palette as Record<string, Record<string, unknown>>)[
        'neutral-dark'
      ]['1100-a0']
    ).toBeDefined();
    expect(system.roles.light['shadow-ambient'].alpha).toBe(0.12);
  });

  /* Figma and other DTCG readers see the theme's overrides, not the defaults. */
  it("writes a theme's role overrides into its DTCG mode file", () => {
    const ocd = createColorSystem(codecademyThemeInput);
    const dark = toDtcgMode(ocd, 'dark') as Record<string, { $value: string }>;
    expect(dark['action-primary'].$value).toBe('{palette.accent.300}');
    expect(
      (toDtcgMode(system, 'dark') as Record<string, { $value: string }>)[
        'action-primary'
      ].$value
    ).not.toBe('{palette.accent.300}');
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
    expect(gradientCssVars(ocd.gradients.light['surface-brand'])).toContain(
      'radial-gradient(circle calc(0.85 * 100cqw) at 100% -5%, color-mix(in oklab, var(--color-palette-accent-alt-300)'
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
    expect(
      theme({
        roles: { light: { 'shadow-ambient': { ref: 'black', alpha: 0.125 } } },
      })
    ).toThrow('shadow-ambient (light) alpha 0.125 has to be a whole percent');
    expect(
      theme({
        roles: { dark: { 'shadow-key': { ref: 'black', alpha: 1.5 } } },
      })
    ).toThrow('shadow-key (dark) alpha 1.5 has to be a whole percent');
    /* 0.07 * 100 is 7.000000000000001 in floating point; still whole. */
    expect(
      theme({
        roles: { light: { 'shadow-ambient': { ref: 'black', alpha: 0.07 } } },
      })
    ).not.toThrow();
  });
});

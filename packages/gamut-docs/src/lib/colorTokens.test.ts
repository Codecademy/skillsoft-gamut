import {
  createColorSystem,
  gamutThemeInput,
  ROLES as GENERATOR_ROLES,
  validate,
  worstGradientContrast,
} from '@skillsoft/gamut-system';
import { describe, expect, it } from 'vitest';

import type { Role } from './colorTokens';
import {
  contrastRule,
  darkModePair,
  gradientCss,
  MODES,
  OTHER_PALETTE_COLORS,
  PALETTE_COLORS,
  PALETTE_GRID,
  paletteColorValue,
  paletteContrast,
  ROLE_GROUPS,
  roleContrast,
  ROLES,
  rolesInGroup,
} from './colorTokens';

const system = createColorSystem(gamutThemeInput);
const BRAND_SURFACES = ['surface-brand', 'surface-brand-subtle'];

const roleNamed = (token: string): Role => {
  const role = ROLES.find((r) => r.token === token);
  if (!role) throw new Error(`No role named ${token}`);
  return role;
};

const paletteColorNamed = (token: string) => {
  const color = PALETTE_COLORS.find((p) => p.token === token);
  if (!color) throw new Error(`No palette color named ${token}`);
  return color;
};

const labels = (token: string) =>
  roleContrast(roleNamed(token), 'light').map(({ label }) => label);

const pairTokens = (token: string, label: string) =>
  roleContrast(roleNamed(token), 'light')
    .find((report) => report.label === label)
    ?.pairs.map((pair) => pair.token);

describe('ROLES', () => {
  it('has every generated role, plus surface-current', () => {
    expect(ROLES.map(({ token }) => token).sort()).toEqual(
      [...GENERATOR_ROLES.map(({ token }) => token), 'surface-current'].sort()
    );
  });

  it('puts every role in one group on the page', () => {
    expect(ROLE_GROUPS.flatMap(rolesInGroup)).toHaveLength(ROLES.length);
  });

  it.each(ROLES.map((role) => [role.token, role] as const))(
    'has a usage line for %s',
    (_token, { usage }) => {
      expect(usage).not.toBe('');
    }
  );
});

describe('palette colors', () => {
  it('fills every family and grade in the grid', () => {
    const grid = PALETTE_GRID.flatMap(({ colors }) => colors);

    expect(grid.filter(({ oklch }) => !oklch)).toEqual([]);
    expect(grid.length + OTHER_PALETTE_COLORS.length).toBe(
      PALETTE_COLORS.length
    );
  });

  it.each(MODES)('lists every %s role under the color it points to', (mode) => {
    for (const role of ROLES) {
      expect(paletteColorNamed(role[mode].ref).usedBy).toContainEqual({
        token: role.token,
        mode,
      });
      expect(paletteColorValue(role[mode].ref)).toBe(role[mode].oklch);
    }
  });

  it.each(
    BRAND_SURFACES.flatMap((token) =>
      MODES.map((mode) => [token, mode] as const)
    )
  )('lists the colors in the %s gradient in %s mode', (token, mode) => {
    const { gradientRefs = [] } = roleNamed(token)[mode];
    const circles = system.gradients[mode][token].circles.length;

    expect(gradientRefs.length).toBeGreaterThan(0);
    expect(gradientRefs.length).toBeLessThanOrEqual(circles);
    for (const ref of gradientRefs) {
      expect(paletteColorNamed(ref).usedBy).toContainEqual({
        token,
        mode,
        gradient: true,
      });
    }
  });

  it('mirrors the grade in dark mode, and swaps the neutrals', () => {
    expect(darkModePair('primary', 800)).toBe('palette-primary-400');
    expect(darkModePair('neutral-light', 100)).toBe(
      'palette-neutral-dark-1100'
    );
    expect(darkModePair('neutral-dark', 1100)).toBe(
      'palette-neutral-light-100'
    );
  });
});

describe('contrastRule', () => {
  it.each(GENERATOR_ROLES.map((role) => [role.token, role] as const))(
    'matches the generator for %s',
    (token, { floor, against }) => {
      expect(contrastRule(token)).toEqual(
        floor === undefined ? undefined : { floor, against }
      );
    }
  );
});

describe('roleContrast', () => {
  const checks = validate(system);

  it.each(
    GENERATOR_ROLES.filter(({ floor }) => floor !== undefined).map(
      ({ token, floor, against = [] }) => [token, floor, against] as const
    )
  )(
    "agrees with the generator's worst ratio for %s",
    (token, floor, against) => {
      const check = checks.find(({ name }) => name === `${token} ≥ ${floor}:1`);
      const ratios = MODES.flatMap((mode) =>
        roleContrast(roleNamed(token), mode)
          .filter(({ label }) => label !== 'Label contrast')
          .flatMap(({ pairs }) => pairs)
          .filter((pair) => against.includes(pair.token ?? ''))
          .map(({ ratio }) => ratio)
      );

      expect(ratios).toHaveLength(against.length * MODES.length);
      expect(Math.abs(Math.min(...ratios) - check!.worst)).toBeLessThan(0.1);
    }
  );

  it.each(
    BRAND_SURFACES.flatMap((token) =>
      MODES.map((mode) => [token, mode] as const)
    )
  )(
    "agrees with the generator's gradient ratios on %s in %s mode",
    (surface, mode) => {
      const pairs = roleContrast(roleNamed(surface), mode).flatMap(
        (report) => report.pairs
      );

      expect(pairs.length).toBeGreaterThan(0);
      for (const { token, ink, ratio } of pairs) {
        const { ratio: expected } = worstGradientContrast(
          system,
          mode,
          surface,
          ink
        );
        expect(Math.abs(ratio - expected), token).toBeLessThan(0.05);
      }
    }
  );

  it('measures text, borders, and actions on a surface', () => {
    expect(labels('surface-default')).toEqual([
      'Text contrast',
      'Border contrast',
      'Action contrast',
    ]);
  });

  it('measures the matching status text, and no actions, on a status surface', () => {
    expect(labels('surface-error')).toEqual([
      'Text contrast',
      'Border contrast',
    ]);
    expect(pairTokens('surface-error', 'Text contrast')).toEqual([
      'text-default',
      'text-subtle',
      'text-error',
    ]);
  });

  it('measures an action under its label and on the brand gradients', () => {
    expect(labels('action-danger')).toEqual([
      'Label contrast',
      'Contrast on surfaces',
    ]);
    expect(pairTokens('action-danger', 'Contrast on surfaces')).toEqual(
      expect.arrayContaining(BRAND_SURFACES)
    );
  });

  it('measures inverse text on fills', () => {
    expect(labels('text-inverse')).toEqual(['Contrast on fills']);
  });

  it('adds a link note to action-primary only', () => {
    const notes = (token: string) =>
      roleContrast(roleNamed(token), 'light').flatMap(({ note }) => note ?? []);

    expect(notes('action-primary')).toEqual([
      expect.stringMatching(/^As link text it needs 4\.5:1/),
    ]);
    expect(notes('action-danger')).toEqual([]);
  });

  it.each(['surface-current', 'state-hover', 'action-disabled'])(
    'has no report for %s',
    (token) => {
      expect(roleContrast(roleNamed(token), 'light')).toEqual([]);
    }
  );
});

describe('paletteContrast', () => {
  it('measures a color on the page background in both modes', () => {
    const { ref } = roleNamed('surface-default').light;
    const [report] = paletteContrast(paletteColorNamed(ref));

    expect(report.pairs.map(({ label }) => label)).toEqual([
      'Light mode',
      'Dark mode',
    ]);
    expect(report.pairs[0].ratio).toBe(1);
    expect(report.pairs[1].ratio).toBeGreaterThan(1);
    expect(report.floor).toBeUndefined();
  });

  it('has no report for a translucent color', () => {
    const translucent = OTHER_PALETTE_COLORS.filter(({ srgb }) =>
      srgb.startsWith('rgba')
    );

    expect(translucent.length).toBeGreaterThan(0);
    expect(translucent.flatMap(paletteContrast)).toEqual([]);
  });
});

describe('gradientCss', () => {
  it("paints the token's gradient over its flat color", () => {
    const css = gradientCss('surface-brand');

    expect(css).toContain('background-color: var(--color-surface-brand);');
    expect(css).toContain('background-image: var(--gradient-surface-brand);');
  });
});

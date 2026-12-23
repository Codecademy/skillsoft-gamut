import { ROLES as GENERATOR_ROLES } from '@skillsoft/gamut-system';
import { describe, expect, it } from 'vitest';

import {
  CARD_ROLES,
  familyRamp,
  FIXED_CARD_STYLE,
  lightnessAt,
  measuredOn,
  mirroredRamp,
  paletteColorNamed,
  roleNamed,
  shortName,
  tokenHref,
  withDeficiency,
} from './colorOverview';
import { contrastRatio, GRADES, PALETTE_GRID } from './colorTokens';

describe('names and links', () => {
  it('links to an anchor on the Tokens tab', () => {
    expect(tokenHref('text-default')).toMatch(
      /\/foundations\/color\/tokens\/#text-default$/
    );
  });

  it('drops the palette prefix', () => {
    expect(shortName('palette-primary-800')).toBe('primary-800');
    expect(shortName('white')).toBe('white');
  });

  it('refuses a token that does not exist', () => {
    expect(() => paletteColorNamed('palette-primary-850')).toThrow();
    expect(() => roleNamed('text-loud')).toThrow();
    expect(() => familyRamp('blue')).toThrow();
  });
});

describe('the example card', () => {
  it('has a color in both modes for every role', () => {
    for (const { light, dark } of CARD_ROLES) {
      expect(light.oklch).toBeTruthy();
      expect(dark.oklch).toBeTruthy();
    }
  });

  it('fixes its title to the light mode palette color', () => {
    expect(FIXED_CARD_STYLE).toContain(
      `--card-title: var(--color-${roleNamed('text-default').light.ref})`
    );
  });

  /* The caption says the title is the same color as the card. */
  it('hides its title in dark mode when the color is fixed', () => {
    expect(roleNamed('text-default').light.ref).toBe(
      roleNamed('surface-raised').dark.ref
    );
  });
});

describe('grades', () => {
  it.each(PALETTE_GRID.map(({ family }) => family))(
    'has the same lightness at every grade in %s',
    (family) => {
      for (const { grade = 0, oklch } of familyRamp(family)) {
        expect(lightnessAt(grade).gray).toBe(`${oklch.split(' ')[0]} 0 0)`);
      }
    }
  );

  /* The page states these gaps and minimums, for any two families. */
  it.each([
    [600, 4.5],
    [500, 3],
  ])('%s apart reaches %s:1', (gap, floor) => {
    const colors = PALETTE_GRID.flatMap((row) => row.colors);

    for (const a of colors)
      for (const b of colors) {
        if ((b.grade ?? 0) - (a.grade ?? 0) < gap) continue;
        expect(
          contrastRatio(a.srgb, b.srgb),
          `${a.token} and ${b.token}`
        ).toBeGreaterThanOrEqual(floor);
      }
  });

  it('gives lightness as a whole percentage, from light to dark', () => {
    const percents = GRADES.map((grade) => lightnessAt(grade).percent);

    expect(percents.every((p) => /^\d+%$/.test(p))).toBe(true);
    expect(percents).toEqual(
      [...percents].sort((a, b) => parseInt(b, 10) - parseInt(a, 10))
    );
  });
});

describe('mirroredRamp', () => {
  it.each(['primary', 'neutral-dark'])(
    'pairs %s with grades that add up to 1200',
    (family) => {
      const { light, dark } = mirroredRamp(family);

      light.forEach(({ grade = 0 }, i) =>
        expect(grade + (dark[i].grade ?? 0)).toBe(1200)
      );
    }
  );

  it('trades the neutral families', () => {
    expect(mirroredRamp('neutral-dark').dark[0].family).toBe('neutral-light');
  });

  /* The page says "most roles". */
  it('is the pair most roles use', () => {
    const paired = GENERATOR_ROLES.filter(({ token }) => {
      const { light, dark } = roleNamed(token);
      const { family, grade } = paletteColorNamed(light.ref);
      if (!family || !grade) return false;
      const ramp = mirroredRamp(family);
      return ramp.dark[GRADES.indexOf(grade as 100)].token === dark.ref;
    });

    expect(paired.length).toBeGreaterThan(GENERATOR_ROLES.length / 2);
  });
});

describe('measuredOn', () => {
  it('gives the ratio and the minimum', () => {
    const { ratio, floor } = measuredOn('text-subtle', 'surface-brand', 'dark');

    expect(floor).toBe(4.5);
    expect(ratio).toBeGreaterThanOrEqual(floor);
  });

  it("refuses a pair the role isn't held to", () => {
    expect(() =>
      measuredOn('text-inverse', 'surface-default', 'light')
    ).toThrow("text-inverse isn't measured on surface-default");
  });
});

describe('withDeficiency', () => {
  const distance = (a: string, b: string) =>
    Math.max(
      ...[1, 3, 5].map((i) =>
        Math.abs(
          parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)
        )
      )
    );
  const light = (token: string) => roleNamed(token).light;

  it.each(['deuteranopia', 'tritanopia'] as const)(
    'leaves white and black alone with %s',
    (deficiency) => {
      expect(withDeficiency(deficiency, { srgb: '#ffffff' })).toBe('#ffffff');
      expect(withDeficiency(deficiency, { srgb: '#000000' })).toBe('#000000');
    }
  );

  /* The page says these two look almost the same. */
  it('brings the warning and error surfaces together', () => {
    const [warning, error] = [light('surface-warning'), light('surface-error')];
    expect(distance(warning.srgb, error.srgb)).toBeGreaterThan(15);
    expect(
      distance(
        withDeficiency('tritanopia', warning),
        withDeficiency('tritanopia', error)
      )
    ).toBeLessThan(6);
  });

  /* And that these two both look gray, so their channels are close. */
  it.each(['viz-2', 'viz-8'])('turns %s gray', (token) => {
    const { light: inLight, dark: inDark } = roleNamed(token);
    for (const color of [inLight, inDark]) {
      const seen = withDeficiency('deuteranopia', color);
      const channels = [1, 3, 5].map((i) => parseInt(seen.slice(i, i + 2), 16));
      expect(Math.max(...channels) - Math.min(...channels)).toBeLessThan(25);
    }
  });
});

describe('chart colors', () => {
  /* The page says a ninth would repeat a color family. */
  it('take each series from a different color family', () => {
    const families = Array.from({ length: 8 }, (_, i) =>
      roleNamed(`viz-${i + 1}`).light.ref.replace(/-\d+$/, '')
    );
    expect(new Set(families).size).toBe(PALETTE_GRID.length);
  });
});

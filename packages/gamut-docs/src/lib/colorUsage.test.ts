import { contentModes } from '@skillsoft/gamut-styles/tokens';
import { describe, expect, it } from 'vitest';

import { roleNamed, withDeficiency } from './colorOverview';
import type { Mode } from './colorTokens';
import {
  contrastRatio,
  contrastRule,
  MODES,
  roleColor,
  rolesInGroup,
} from './colorTokens';
import { ratioOn } from './colorUsage';

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

describe('ratioOn', () => {
  it('formats a ratio to two decimal places, like the Tokens page', () => {
    expect(ratioOn('light', 'text-default', 'text-default')).toBe('1.00:1');
    expect(ratioOn('light', 'text-subtle', 'surface-raised')).toMatch(
      /^\d+\.\d{2}:1$/
    );
  });

  it('measures a background in a mode of its own', () => {
    expect(ratioOn('dark', 'action-primary', 'surface-default', 'light')).toBe(
      `${contrastRatio(
        roleColor('dark', 'action-primary'),
        roleColor('light', 'surface-default')
      ).toFixed(2)}:1`
    );
  });
});

/* The captions say that each do is easy to see and each don't isn't. */
describe('the do and don’t pairs', () => {
  it.each([
    ['text-subtle', 'surface-raised', AA_TEXT],
    ['border-default', 'surface-raised', AA_NON_TEXT],
    ['text-inverse', 'action-primary', AA_TEXT],
  ])('has %s pass on %s', (ink, ground, floor) => {
    for (const mode of MODES)
      expect(parseFloat(ratioOn(mode, ink, ground))).toBeGreaterThan(floor);
  });

  it.each([
    ['border-subtle', 'surface-raised', AA_NON_TEXT],
    ['text-default', 'action-primary', AA_TEXT],
    ['action-primary', 'text-default', AA_NON_TEXT],
  ])('has %s fail on %s', (ink, ground, floor) => {
    for (const mode of MODES)
      expect(parseFloat(ratioOn(mode, ink, ground))).toBeLessThan(floor);
  });

  it('has a dark mode button fail in a light section', () => {
    expect(
      parseFloat(ratioOn('dark', 'action-primary', 'surface-default', 'light'))
    ).toBeLessThan(AA_NON_TEXT);
  });
});

describe('what the page says about roles', () => {
  it('has the same color for text-default and action-neutral', () => {
    for (const mode of MODES)
      expect(roleNamed('text-default')[mode].ref).toBe(
        roleNamed('action-neutral')[mode].ref
      );
  });

  it.each([
    ['text-success', 'surface-success'],
    ['text-warning', 'surface-warning'],
    ['text-error', 'surface-error'],
  ])('has %s checked on %s, the page, and cards', (text, surface) => {
    expect(contrastRule(text)?.against).toEqual([
      'surface-sunken',
      'surface-default',
      'surface-raised',
      surface,
    ]);
  });
});

/* The page says these work on every surface. The generator only checks status
   text on neutral surfaces and its own status surface, and chart colors on the
   page. */
describe('roles that work on every surface', () => {
  const surfaces = rolesInGroup('surface').filter(
    ({ token }) => token !== 'surface-current'
  );
  const status = ['text-success', 'text-warning', 'text-error'];

  it.each(status)('has %s pass on every flat surface', (token) => {
    for (const mode of MODES)
      for (const surface of surfaces)
        expect(
          contrastRatio(roleColor(mode, token), roleColor(mode, surface.token)),
          `${surface.token} in ${mode}`
        ).toBeGreaterThan(AA_TEXT);
  });

  /* `text-subtle` is checked on the gradients. Status text is further from the
     surfaces in lightness, so it passes wherever `text-subtle` does. */
  it.each(status)('has %s stand out more than text-subtle', (token) => {
    for (const mode of MODES)
      for (const surface of surfaces)
        expect(
          contrastRatio(roleColor(mode, token), roleColor(mode, surface.token))
        ).toBeGreaterThan(
          contrastRatio(
            roleColor(mode, 'text-subtle'),
            roleColor(mode, surface.token)
          )
        );
  });

  it.each(rolesInGroup('viz').map(({ token }) => token))(
    'has %s reach 3:1 on every flat surface',
    (token) => {
      for (const mode of MODES)
        for (const surface of surfaces)
          expect(
            contrastRatio(
              roleColor(mode, token),
              roleColor(mode, surface.token)
            ),
            `${surface.token} in ${mode}`
          ).toBeGreaterThanOrEqual(AA_NON_TEXT);
    }
  );
});

/* The page names two pairs of chart colors that look alike. This compares hue
   and lightness in Oklab, where equal distances look about equally different. */
describe('chart colors with deuteranopia', () => {
  const oklab = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  };
  const pairs = (mode: Mode) => {
    const seen = rolesInGroup('viz').map(({ token }) => ({
      token,
      lab: oklab(
        withDeficiency('deuteranopia', { srgb: roleColor(mode, token) })
      ),
    }));
    return seen
      .flatMap((a, i) =>
        seen.slice(i + 1).map((b) => ({
          pair: `${a.token} ${b.token}`,
          distance: Math.hypot(...a.lab.map((value, k) => value - b.lab[k])),
        }))
      )
      .sort((a, b) => a.distance - b.distance)
      .map(({ pair }) => pair);
  };

  it('has viz-2 and viz-8 among the closest pairs in both modes', () => {
    for (const mode of MODES)
      expect(pairs(mode).slice(0, 3)).toContain('viz-2 viz-8');
  });

  it('has viz-2 and viz-7 among the closest pairs in dark mode', () => {
    expect(pairs('dark').slice(0, 3)).toContain('viz-2 viz-7');
  });
});

describe('Background', () => {
  it.each(
    rolesInGroup('surface').filter(({ token }) => token !== 'surface-current')
  )('keeps the mode of the page on $token', ({ token }) => {
    for (const mode of MODES)
      expect(
        (contentModes as Record<string, string>)[roleNamed(token)[mode].ref]
      ).toBe(mode);
  });
});

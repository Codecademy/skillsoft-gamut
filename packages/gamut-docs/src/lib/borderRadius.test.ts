import { theme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { nestedPairs, RADIUS_SIZES, radiusTokens } from './borderRadius';

describe('radiusTokens', () => {
  it('lists every token in the theme, with its value', () => {
    expect(
      Object.fromEntries(radiusTokens.map(({ token, value }) => [token, value]))
    ).toEqual(theme.borderRadii);
  });

  it('has sizes for every token', () => {
    expect(Object.keys(RADIUS_SIZES)).toEqual(Object.keys(theme.borderRadii));
  });

  it('covers every size once', () => {
    const { sm, md, lg, xl } = RADIUS_SIZES;
    expect(sm.min).toBeUndefined();
    expect(md.min).toBe(sm.max! + 1);
    expect(lg.min).toBe(md.max! + 1);
    expect(xl.min).toBe(lg.max! + 1);
    expect(xl.max).toBeUndefined();
  });

  it.each(radiusTokens)(
    'draws the $token example at a size the token is for',
    ({ example, min = 0, max = Infinity }) => {
      const side = Math.min(example.width, example.height);
      expect(side).toBeGreaterThanOrEqual(min);
      expect(side).toBeLessThanOrEqual(max);
    }
  );
});

describe('nestedPairs', () => {
  const spacing = {
    0: 0,
    4: '0.25rem',
    8: '0.5rem',
    12: '0.75rem',
    16: '1rem',
  };

  it('finds the pairs where the outer radius minus the padding is a token', () => {
    const radii = {
      none: '0px',
      sm: '4px',
      md: '8px',
      lg: '16px',
      xl: '24px',
      full: '999px',
    };
    expect(nestedPairs(radii, spacing)).toEqual([
      { outer: 'xl', padding: 8, inner: 'lg' },
      { outer: 'xl', padding: 16, inner: 'md' },
      { outer: 'lg', padding: 8, inner: 'md' },
      { outer: 'lg', padding: 12, inner: 'sm' },
      { outer: 'md', padding: 4, inner: 'sm' },
    ]);
  });

  it('leaves out padding as big as the outer radius', () => {
    expect(nestedPairs({ none: '0px', sm: '4px' }, { 4: '4px' })).toEqual([]);
  });

  it('reads the theme by default', () => {
    expect(nestedPairs()).toEqual(
      nestedPairs(theme.borderRadii, theme.spacing)
    );
  });
});

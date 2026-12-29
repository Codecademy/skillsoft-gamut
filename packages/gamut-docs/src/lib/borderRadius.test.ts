import { theme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { nestedPaddings, RADIUS_SIZES, radiusTokens } from './borderRadius';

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

describe('nestedPaddings', () => {
  const spacing = {
    0: 0,
    4: '0.25rem',
    8: '0.5rem',
    12: '0.75rem',
    16: '1rem',
    24: '1.5rem',
  };
  const radii = {
    none: '0px',
    sm: '4px',
    md: '8px',
    lg: '16px',
    xl: '24px',
    full: '999px',
  };
  const find = (outer: string, inner: string) =>
    nestedPaddings(radii, spacing)
      .find((row) => row.outer === outer)
      ?.inner.find(({ token }) => token === inner);

  it('is the difference between two different radii', () => {
    expect(find('xl', 'lg')?.padding).toBe(8);
    expect(find('xl', 'md')?.padding).toBe(16);
    expect(find('lg', 'md')?.padding).toBe(8);
    expect(find('lg', 'sm')?.padding).toBe(12);
    expect(find('md', 'sm')?.padding).toBe(4);
  });

  it('is the radius when both are the same', () => {
    expect(find('md', 'md')?.padding).toBe(8);
    expect(find('lg', 'lg')?.padding).toBe(16);
    expect(find('xl', 'xl')?.padding).toBe(24);
  });

  it('rounds up to a spacing token', () => {
    expect(find('xl', 'sm')?.padding).toBe(24);
  });

  it('has no padding for an inner token bigger than the outer one', () => {
    expect(find('md', 'lg')).toEqual({ token: 'lg' });
  });

  it('leaves out `none`, `full`, and the smallest outer token', () => {
    const rows = nestedPaddings(radii, spacing);
    expect(rows.map(({ outer }) => outer)).toEqual(['md', 'lg', 'xl']);
    expect(rows[0].inner.map(({ token }) => token)).toEqual([
      'sm',
      'md',
      'lg',
      'xl',
    ]);
  });

  it('has a padding for every pair that fits in the theme', () => {
    nestedPaddings().forEach(({ inner }, row) => {
      inner.slice(0, row + 2).forEach(({ padding }) => {
        expect(padding).toBeGreaterThan(0);
      });
    });
  });
});

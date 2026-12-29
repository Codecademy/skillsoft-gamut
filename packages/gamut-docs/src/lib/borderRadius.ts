/*
 * What the tables on Border radius > Usage and Tokens list. The values and the
 * padding for nested corners come from the theme, so they change when the tokens
 * do. The sizes each token is for are a design rule that isn't in the theme, so
 * they're here.
 */
import { theme } from '@skillsoft/gamut-styles';

export type RadiusToken = keyof typeof theme.borderRadii;

export const radii: Record<RadiusToken, string> = theme.borderRadii;

export interface RadiusSize {
  /* The shortest side the token is for, or the shape, when size isn't the rule. */
  text: string;
  min?: number;
  max?: number;
  /* The page's example, in pixels. */
  example: { width: number; height: number };
}

export const RADIUS_SIZES: Record<RadiusToken, RadiusSize> = {
  none: { text: 'Any, for flush corners', example: { width: 128, height: 48 } },
  sm: {
    text: '24px and under',
    max: 24,
    example: { width: 72, height: 24 },
  },
  md: {
    text: '25–64px',
    min: 25,
    max: 64,
    example: { width: 96, height: 40 },
  },
  lg: {
    text: '65–159px',
    min: 65,
    max: 159,
    example: { width: 136, height: 88 },
  },
  xl: {
    text: '160px and up',
    min: 160,
    example: { width: 160, height: 160 },
  },
  full: {
    text: 'Any, for a pill or circle',
    example: { width: 72, height: 24 },
  },
};

export const radiusTokens = Object.entries(radii).map(([token, value]) => ({
  token: token as RadiusToken,
  value,
  ...RADIUS_SIZES[token as RadiusToken],
}));

type Scale = Record<string, number | string>;

/* A theme value such as `8px`, `0.5rem`, or `0`, in pixels. */
const toPixels = (value: number | string) =>
  parseFloat(String(value)) * (String(value).endsWith('rem') ? 16 : 1);

export interface NestedPadding {
  outer: string;
  /* `padding` is in pixels, and missing where the inner token is the bigger one. */
  inner: { token: string; padding?: number }[];
}

/* The least padding between an outer and an inner element, for each pair of
   tokens. It's the difference between their radii, which keeps the gap even
   around the corner. Two equal radii can't have an even gap, so they get as much
   padding as the radius, which is enough for them to look like separate shapes.
   Either is rounded up to a spacing token. The smallest token isn't an outer
   one, because an element that small has nothing rounded in it. */
export const nestedPaddings = (
  scale: Scale = radii,
  spacing: Scale = theme.spacing
): NestedPadding[] => {
  const sizes = Object.entries(scale)
    .filter(([token]) => token !== 'none' && token !== 'full')
    .map(([token, value]) => ({ token, radius: toPixels(value) }))
    .sort((a, b) => a.radius - b.radius);
  const steps = Object.values(spacing)
    .map(toPixels)
    .sort((a, b) => a - b);

  return sizes.slice(1).map((outer) => ({
    outer: outer.token,
    inner: sizes.map(({ token, radius }) => {
      if (radius > outer.radius) return { token };
      const least = outer.radius - radius || radius;
      return { token, padding: steps.find((step) => step >= least) };
    }),
  }));
};

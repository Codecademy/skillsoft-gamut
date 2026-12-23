/*
 * What Border radius > Tokens lists. The values and the nested pairs come from
 * the theme, so they change when the tokens do. The sizes each token is for are
 * a design rule that isn't in the theme, so they're here.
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

export interface NestedPair {
  outer: string;
  padding: number;
  inner: string;
}

/* Every outer token and spacing token whose difference is another radius token.
   `full` isn't a size, and an inner radius of 0 means the padding is too big. */
export const nestedPairs = (
  scale: Scale = radii,
  spacing: Scale = theme.spacing
): NestedPair[] => {
  const sizes = Object.entries(scale)
    .filter(([token]) => token !== 'none' && token !== 'full')
    .map(([token, value]) => ({ token, radius: toPixels(value) }))
    .sort((a, b) => b.radius - a.radius);
  const paddings = Object.values(spacing)
    .map(toPixels)
    .filter((padding) => padding > 0)
    .sort((a, b) => a - b);

  return sizes.flatMap((outer) =>
    paddings.flatMap((padding) =>
      sizes
        .filter(({ radius }) => radius === outer.radius - padding)
        .map((inner) => ({ outer: outer.token, padding, inner: inner.token }))
    )
  );
};

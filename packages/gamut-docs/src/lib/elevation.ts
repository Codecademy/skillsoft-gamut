/*
 * What Elevation > Usage and Tokens list, and what its drawings use: the layers
 * (z-index) and the depths (shadows).
 *
 * TODO (GMT-1895): the names and values are typed in, because the tokens don't
 * have them until PR 102 merges. Once it has, replace `LAYERS` with `zIndexes`
 * from `@skillsoft/gamut-styles` and `DEPTHS` with `theme.depth`. The uses are
 * guidance that isn't in the theme, so they stay here.
 */

/* From lowest to highest. */
export const LAYERS = {
  underlay: -100,
  base: 0,
  foreground: 100,
  floating: 200,
  appBar: 300,
  flyout: 400,
  modal: 500,
  popover: 600,
  topmost: 700,
} as const;

export type Layer = keyof typeof LAYERS;

const shadow = (key: string, ambient: string) =>
  `${key} var(--color-shadow-key), ${ambient} var(--color-shadow-ambient)`;

/* A depth is a whole `box-shadow` value, so it can go straight into a style. The
   colors in it are the ones for the mode it's drawn in. */
export const DEPTHS = {
  low: shadow('0 1px 4px 0', '0 2px 7px 0'),
  'low-hover': shadow('0 2px 6px 0', '0 6px 16px 0'),
  'low-pressed': shadow('0 1px 2px 0', '0 1px 3px 0'),
  medium: shadow('0 4px 8px 0', '0 8px 24px 0'),
  high: shadow('0 8px 16px 0', '0 16px 48px 0'),
} as const;

export type Depth = keyof typeof DEPTHS;

export const LAYER_USES: Record<Layer, string> = {
  underlay: 'Decoration behind content',
  base: 'Normal page content',
  foreground: 'Sticky table headers, inline tips',
  floating: 'Chat buttons, inline popovers',
  appBar: 'The app header',
  flyout: 'Side panels that open over the page',
  modal: 'Modals, dialogs',
  popover: 'Popovers, select menus',
  topmost: 'Floating tips, toasts',
};

/* Backticks set code. */
export const DEPTH_USES: Record<Depth, string> = {
  low: 'Clickable cards, sticky bars with content under them',
  'low-hover': 'A `low` element you can click, on hover',
  'low-pressed': 'A `low` element you can click, while pressed',
  medium: 'Menus, popovers, toasts',
  high: 'Modals, dialogs, flyouts',
};

export const layerTokens = Object.entries(LAYERS).map(([token, value]) => ({
  token: token as Layer,
  path: `zIndexes.${token}`,
  value,
  use: LAYER_USES[token as Layer],
}));

/* A theme key with a hyphen needs brackets. */
const depthPath = (token: string) =>
  token.includes('-') ? `theme.depth['${token}']` : `theme.depth.${token}`;

/* The two parts of a depth: the offset, blur, and spread, then the color role. */
const shadowParts = (value: string) =>
  value.split(', ').map((part) => {
    const [, geometry, role] = part.match(/^(.*) var\(--color-(.*)\)$/) ?? [];
    return { geometry, role };
  });

export const depthTokens = Object.entries(DEPTHS).map(([token, value]) => ({
  token: token as Depth,
  path: depthPath(token),
  value,
  parts: shadowParts(value),
  use: DEPTH_USES[token as Depth],
}));

/* A number as text, with a real minus sign. */
export const formatLayer = (value: number) => String(value).replace('-', '−');

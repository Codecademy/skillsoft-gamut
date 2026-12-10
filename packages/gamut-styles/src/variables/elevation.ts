type ThemeColors = Record<string, string>;

/*
 * Brand shadows, drawn in the shadow roles. Every depth composes
 * `shadow-key` (the tight contact layer) and `shadow-ambient` (the soft
 * falloff), so the layer count is the same at every level and shadows
 * animate cleanly between them. Geometry lives here until depth becomes
 * CSS variables; the colors are already role names.
 */
const layers = (colors: ThemeColors, key: string, ambient: string): string =>
  `${key} ${colors['shadow-key']}, ${ambient} ${colors['shadow-ambient']}`;

/*
 * The depth scale: one shadow per depth, plus the low depth's interaction
 * states. Components ask for a depth, not a shadow; each brand decides what
 * a depth looks like. `flat` has no entry, since it has no shadow.
 *
 * - `low`: interactive elements at rest, and sticky bars while content
 *   scrolls under them. `low-hover` spreads rather than darkens;
 *   `low-pressed` tightens.
 * - `medium`: floats over the page (popovers, menus, tips, toasts).
 * - `high`: blocks the page (modals, dialogs, flyouts), over `shadow-scrim`.
 */
export type DepthScale = {
  low: string;
  'low-hover': string;
  'low-pressed': string;
  medium: string;
  high: string;
};

export type DepthToken = keyof DepthScale;

export type DepthScaleFactory = (theme: { colors: ThemeColors }) => DepthScale;

// The soft depth scale, falling straight down.
export const softDepth: DepthScaleFactory = ({ colors }) => ({
  low: layers(colors, '0 1px 4px 0', '0 2px 7px 0'),
  'low-hover': layers(colors, '0 2px 6px 0', '0 6px 16px 0'),
  'low-pressed': layers(colors, '0 1px 2px 0', '0 1px 3px 0'),
  medium: layers(colors, '0 4px 8px 0', '0 8px 24px 0'),
  high: layers(colors, '0 8px 16px 0', '0 16px 48px 0'),
});

/*
 * The hard-offset depth scale, for the Codecademy theme only, drawn in
 * `shadow-key`. The brand makes `shadow-ambient` transparent, and the ambient
 * layer stays at zero size. `low` is old core's CTAButton offset at rest
 * (-4px) and `low-hover` its hover offset (-8px); `low-pressed` drops the
 * shadow. Sticky bars don't take `low` in this theme (`useStickyLift`), so
 * they stay flat. `medium` and `high` have no shadow; components that sit
 * there draw the checker pattern instead (`usePatternUnderlay`).
 */
export const offsetDepth: DepthScaleFactory = ({ colors }) => {
  const none = '0 0 0 0';
  const flat = layers(colors, none, none);
  return {
    low: layers(colors, '-4px 4px 0 0', none),
    'low-hover': layers(colors, '-8px 8px 0 0', none),
    'low-pressed': flat,
    medium: flat,
    high: flat,
  };
};

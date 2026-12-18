import type { Theme } from '@emotion/react';
import { useTheme } from '@emotion/react';
import type { PatternProps } from '@skillsoft/gamut-patterns';
import { CheckerDense } from '@skillsoft/gamut-patterns';
import type { DepthToken } from '@skillsoft/gamut-styles';
import { ColorMode } from '@skillsoft/gamut-styles';
import type * as React from 'react';

/*
 * A depth's shadow, for styles the `boxShadow` prop can't reach: styled
 * functions and react-select's style objects. Surfaces that float over the
 * page (Popover, Menu, the SelectDropdown menu, Tips and Toast) take `medium`;
 * surfaces that block it (Modal and Dialog) take `high`. The Codecademy
 * theme's `medium` and `high` have no shadow, so its checker pattern
 * separates them instead.
 *
 * Each of these surfaces has a 1px `border-subtle` edge. The elevation
 * proposal gives the Codecademy theme `border-default` (its ink outline) at
 * `medium` and `high`, through a `border-overlay` alias that doesn't exist
 * yet. Until it does, every theme draws `border-subtle`.
 */
export const depthShadow =
  (depth: DepthToken) =>
  ({ theme }: { theme: Theme }) => ({
    boxShadow: theme?.depth?.[depth],
  });

export const checkerPatternColor = 'border-subtle' as const;

type PatternComponent = React.ComponentType<PatternProps>;

// One wrapper per pattern, so a re-render doesn't remount it.
const darkPatterns = new WeakMap<PatternComponent, PatternComponent>();

/*
 * Draws `Pattern` in dark mode's `border-subtle`, whatever mode the page is
 * in. `contents` leaves the pattern positioned against its own container.
 */
const darkPattern = (Pattern: PatternComponent): PatternComponent => {
  let Dark = darkPatterns.get(Pattern);
  if (!Dark) {
    Dark = (props: PatternProps) => (
      <ColorMode color={checkerPatternColor} display="contents" mode="dark">
        <Pattern {...props} />
      </ColorMode>
    );
    darkPatterns.set(Pattern, Dark);
  }
  return Dark;
};

/*
 * The checker pattern behind Popover (and Coachmark), Modal and Dialog,
 * Toast, PreviewTip and the DatePicker calendar is the Codecademy theme's
 * alone (design's map). It's always dark, drawn in dark mode's
 * `border-subtle` even on a light page. The other themes separate those
 * surfaces with their edge and shadow instead (design's elevation
 * proposal). Themes from before the color system keep the pattern.
 *
 * Returns the pattern to draw, `CheckerDense` unless one is passed, or
 * `null` when the theme has no checker pattern or no pattern is passed.
 */
export const useCheckerPattern = (
  // null opts out of the default.
  Pattern: PatternComponent | null = CheckerDense
): PatternComponent | null =>
  useIsCodecademyTheme() && Pattern ? darkPattern(Pattern) : null;

/*
 * How an interactive surface moves on hover, as a CSS transform. The
 * Codecademy theme's card moves up and right, toward its hard-offset shadow;
 * other themes don't move it, since their shadow alone shows the hover.
 */
export const useHoverLift = (): string =>
  useIsCodecademyTheme() ? 'translate(4px, -4px)' : 'none';

// The Codecademy theme, or a theme from before the color system.
export const useIsCodecademyTheme = () => {
  const { colorTheme } = useTheme() as { colorTheme?: string };
  return colorTheme === undefined || colorTheme === 'codecademy';
};

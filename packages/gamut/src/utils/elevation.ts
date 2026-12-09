import type { Theme } from '@emotion/react';
import { useTheme } from '@emotion/react';
import type { PatternProps } from '@skillsoft/gamut-patterns';
import { CheckerDense } from '@skillsoft/gamut-patterns';
import type * as React from 'react';

/*
 * The theme's raised shadow, for floating surfaces (menus, popovers, tips,
 * toasts, the SelectDropdown menu). Design's map gives them a `border-subtle`
 * hairline and lets the shadow separate them from what's underneath.
 * Design hasn't defined an overlay depth yet, so they use the raised depth
 * for now.
 */
export const raisedShadow = ({ theme }: { theme: Theme }) => ({
  boxShadow: theme?.elevation?.['rest-shadow'],
});

/*
 * The pattern underlay behind Card, Popover (and Coachmark), Modal, Toast,
 * PreviewTip and the DatePicker calendar is Original Codecademy's alone (design's map), drawn
 * in `border-subtle`. Skillsoft and the other brands separate those surfaces
 * with their edge and shadow instead (design's elevation proposal). Themes
 * from before the color system keep the pattern.
 *
 * Returns the pattern to draw, `CheckerDense` unless one is passed, or
 * `null` when the theme has no underlay.
 */
export const usePatternUnderlay = (
  Pattern: React.ComponentType<PatternProps> = CheckerDense
): React.ComponentType<PatternProps> | null => {
  const { brand } = useTheme() as { brand?: string };
  return brand === undefined || brand === 'originalCodecademy' ? Pattern : null;
};

export const checkerPatternColor = 'border-subtle' as const;

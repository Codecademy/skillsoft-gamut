import type { Theme } from '@emotion/react';
import { useTheme } from '@emotion/react';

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
 * The checker pattern behind Modal, Toast, PreviewTip and the DatePicker
 * calendar is Codecademy's alone (design's map). Skillsoft and the other
 * themes separate those surfaces with their edge and shadow instead (design's
 * elevation proposal). Themes from before the color system keep the pattern.
 */
export const useCheckerPattern = (): boolean => {
  const { colorTheme } = useTheme() as { colorTheme?: string };
  return colorTheme === undefined || colorTheme === 'codecademy';
};

/*
 * Drawn in `text-default` so the pattern reads as ink on the light surface.
 * It was `border-subtle`, a light hairline that rendered as a white pattern.
 */
export const checkerPatternColor = 'text-default' as const;

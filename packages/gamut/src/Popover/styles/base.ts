import { states, variant } from '@skillsoft/gamut-styles';

import { toolTipBodyCss } from '../../Tips/shared/styles/styles';

export const borderStyles = {
  border: 1,
  borderColor: 'border-subtle',
} as const;
export const popoverPrimaryBgColor = `surface-raised`;

/**
 * For the Popover + Tooltip style files:
 *
 * 'above' + 'below' map to position, 'top' + 'bottom' map to beak alignment
 *  variants for both follow this formula: `position`-`beakPosition`
 *  Popovers additionally will have `-sml` added to the end of this string if they are the `secondary` variant
 *
 */

export const transformValues = {
  right: 'translateX(-100%)',
  left: 'translateX(0%)',
  above: 'translateY(-100%)',
  below: 'translateY(0%)',
  center: '',
};

export const popoverStates = states({
  widthRestricted: {
    minWidth: '4rem',
    maxWidth: '16rem',
  },
});

export const raisedDivVariants = variant({
  base: {
    zIndex: 'foreground',
    ...borderStyles,
  },
  defaultVariant: 'primary',
  variants: {
    primary: {
      bg: popoverPrimaryBgColor,
      borderRadius: 'sm',
    },
    secondary: {
      ...toolTipBodyCss,
      width: 'inherit',
    },
  },
});

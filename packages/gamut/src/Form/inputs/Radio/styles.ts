import {
  css,
  theme,
  timing,
  transitionConcat,
  variant,
} from '@skillsoft/gamut-styles';

import { InteractiveSelectors } from '../../../ButtonBase/ButtonBase';
import {
  formBaseComponentStyles,
  formFieldBaseDisabledStyles,
} from '../../styles';

enum RadioSelectors {
  OUTLINE_AND_SHADOW = `${InteractiveSelectors.OUTLINE}, ${InteractiveSelectors.SHADOW}`,
  CHECKED_BEFORE = '&:checked + label::before',
  CHECKED_AFTER = '&:checked + label::after',
  HOVER_FOCUS_BEFORE = '&:hover + label::before, &:focus + label::before',
}

const consistentLabelStyles = {
  content: '""',
  display: 'block',
  width: 20,
  height: 20,
  minWidth: 20,
  borderRadius: 'full',
  mr: 8,
} as const;

export const radioLabel = css({
  ...formBaseComponentStyles,
  bg: 'transparent',
  display: 'flex',
  py: 16,
  alignItems: 'center',
  cursor: 'pointer',
  position: 'relative',
  [RadioSelectors.OUTLINE_AND_SHADOW]: consistentLabelStyles,
  [InteractiveSelectors.OUTLINE]: {
    bg: 'surface-raised',
    boxShadow: `0 0 0 1px ${theme.colors['border-default']}`,
    transition: timing.medium,
  },
  [InteractiveSelectors.SHADOW]: {
    position: 'absolute',
    transition: transitionConcat(['transform'], 'medium', 'ease-in-out'),
    borderWidth: 5,
    borderStyle: 'solid',
    borderColor: 'surface-raised',
    transform: 'scale(0)',
  },
  width: 'max-content',
});

export const radioInput = css({
  [RadioSelectors.CHECKED_AFTER]: {
    bg: 'action-primary',
    borderWidth: 4,
    borderStyle: 'solid',
    borderColor: 'surface-raised',
    transform: 'scale(1)',
  },
  [RadioSelectors.CHECKED_BEFORE]: {
    boxShadow: `0 0 0 1px ${theme.colors['action-primary']}`,
  },
  [RadioSelectors.HOVER_FOCUS_BEFORE]: {
    boxShadow: `0 0 0 2px ${theme.colors['action-primary']}`,
  },
});

/*
 * Design's radio map: the unchecked ring is `border-default`, and a checked
 * radio is `action-primary` (it used to take the label's text color). Error
 * draws in the label's color; a disabled radio keeps the `border-default`
 * ring and draws its dot in the label's color. Hover and focus are always
 * the `action-primary` ring.
 */
const currentColorRing = {
  [InteractiveSelectors.OUTLINE]: {
    boxShadow: `0 0 0 1px currentColor`,
  },
} as const;

const currentColorChecked = {
  [RadioSelectors.CHECKED_AFTER]: {
    bg: 'currentColor',
  },
  [RadioSelectors.CHECKED_BEFORE]: {
    boxShadow: `0 0 0 1px currentColor`,
  },
} as const;

export const conditionalRadioLabelStyles = variant({
  base: {
    [InteractiveSelectors.OUTLINE]: {
      boxShadow: `0 0 0 1px ${theme.colors['border-default']}`,
    },
  },
  variants: {
    error: {
      ...currentColorRing,
      [RadioSelectors.OUTLINE_AND_SHADOW]: {
        color: 'text-error',
      },
    },
    disabled: {
      ...formFieldBaseDisabledStyles,
      [InteractiveSelectors.OUTLINE]: {
        boxShadow: `0 0 0 1px ${theme.colors['border-default']}`,
      },
    },
  },
});

export const conditionalRadioInputStyles = variant({
  base: {
    [RadioSelectors.CHECKED_AFTER]: {
      bg: 'action-primary',
    },
    [RadioSelectors.CHECKED_BEFORE]: {
      boxShadow: `0 0 0 1px ${theme.colors['action-primary']}`,
    },
  },
  variants: {
    error: {
      ...currentColorChecked,
      [RadioSelectors.HOVER_FOCUS_BEFORE]: {
        boxShadow: `0 0 0 2px ${theme.colors['action-primary']}`,
      },
    },
    disabled: {
      ...formFieldBaseDisabledStyles,
      ...currentColorChecked,
      [RadioSelectors.HOVER_FOCUS_BEFORE]: {
        boxShadow: `0 0 0 1px currentColor`,
      },
    },
  },
});

import { system, theme, transitionConcat } from '@skillsoft/gamut-styles';

import {
  formBaseStyles,
  formFieldBaseDisabledStyles,
  InputSelectors,
} from '../../styles';

export const checkboxLabel = system.css({
  display: 'flex',
  alignItems: 'flex-start',
  cursor: 'pointer',
  m: 4,
  px: 0,
  py: 16,
  ...formBaseStyles,
});

export const checkboxLabelStates = system.states({
  disabled: {
    cursor: 'not-allowed',
  },
});

export const checkboxPadding = system.variant({
  defaultVariant: 'base',
  prop: 'spacing',
  variants: {
    base: {
      py: 16,
    },
    tight: {
      py: 4,
    },
  },
});

export const checkboxElement = system.css({
  position: 'relative',
  mr: 8,
  minWidth: 22,
  width: 22,
  height: 22,
  /* An unchecked box is a field: `surface-raised`, whatever it sits on. */
  bg: 'surface-raised',
  borderColor: 'border-default',
  borderRadius: '4px' as keyof typeof theme.borderRadii, // hardcoded so that it is not impacted by the theme's border-radius token
  borderStyle: 'solid',
  borderWidth: '2px',
  /*
   * The hover ring is always 2px, so it sits in the outline at rest as a
   * transparent 2px ring. Only its color transitions; animating the width
   * from 0 made the ring jump in thickness and color on hover.
   */
  outline: '2px solid transparent',
  outlineOffset: '2px',
  transition: transitionConcat(
    ['transform', 'outline-color', 'background-color', 'box-shadow'],
    'slow',
    'ease-in-out'
  ),
  [InputSelectors.HOVER]: {
    outline: `2px solid ${theme.colors['action-primary']}`,
    outlineOffset: '2px',
  },
});

export const polyline = system.css({
  color: 'text-inverse',
});

export const checkboxTextStates = system.states({
  multiline: {
    fontSize: 14,
  },
  disabled: formFieldBaseDisabledStyles,
});

export const checkboxElementStates = system.states({
  multiline: {
    mt: 4,
  },
  active: {
    color: 'action-primary',
    borderColor: 'action-primary',
  },
  disabled: {
    color: 'action-disabled',
    [InputSelectors.HOVER]: {
      outline: 'none',
    },
    /* On the disabled fill the mark is a knockout, like a disabled button label. */
    '& polyline, & line': {
      color: 'surface-raised',
    },
  },
  hasBg: {
    bg: 'currentColor',
  },
  hideBorder: {
    borderColor: 'transparent',
  },
});

export const checkboxInput = system.css({
  [InputSelectors.FOCUS_LABEL_DIV_CHILD]: {
    outline: `2px solid ${theme.colors['action-primary']}`,
    outlineOffset: '2px',
  },
});

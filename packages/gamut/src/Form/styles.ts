import styled from '@emotion/styled';
import { css, theme, transitionConcat, variant } from '@skillsoft/gamut-styles';

import { InteractiveSelectors } from '../ButtonBase/ButtonBase';

export type conditionalStyleProps = {
  error?: boolean;
  activated?: boolean;
  isFocused?: boolean | null;
  isDisabled?: boolean | null;
};

export const formBaseStyles = {
  fontWeight: 'base',
  fontSize: 16,
  color: 'text-default',
} as const;

export const formBaseComponentStyles = {
  width: 1,
  outline: 'none',
  bg: 'surface-raised',
  minWidth: 'auto',
  ...formBaseStyles,
} as const;

export const formFieldFocusStyles = {
  borderColor: 'action-primary',
  boxShadow: `inset 0 0 0 1px ${theme.colors['action-primary']}`,
} as const;

/* A disabled label is `action-disabled`, the same color as a disabled fill. */
export const formFieldTextDisabledStyles = {
  color: 'action-disabled',
  cursor: 'not-allowed',
} as const;

export const formFieldBaseDisabledStyles = {
  borderColor: 'currentColor',
  opacity: 1,
  ...formFieldTextDisabledStyles,
} as const;

/*
 * A disabled field drops to `surface-sunken` and draws its outline, value and
 * chevron in `action-disabled`, the same color as its label. It has no
 * disabled fill, so nothing in it is a knockout.
 */
export const formFieldDisabledStyles = {
  ...formFieldBaseDisabledStyles,
  borderColor: 'action-disabled',
  bg: 'surface-sunken',
  /*
   * A selector nested this deep skips the theme scale, so hover names the
   * color directly: `currentColor` is the `action-disabled` ink above.
   */
  [InteractiveSelectors.HOVER]: {
    borderColor: 'currentColor',
  },
} as const;

export const formFieldPaddingStyles = {
  py: 12,
  px: 8,
} as const;

export const formBaseFieldStylesObject = {
  ...formBaseComponentStyles,
  transition: transitionConcat(
    ['background-color', 'box-shadow'],
    'slow',
    'ease-in-out'
  ),
  border: 1,
  borderColor: 'border-default',
  borderRadius: 'md',
  /* Hover darkens the outline; blue only ever means focus. */
  [InteractiveSelectors.HOVER]: {
    borderColor: 'border-strong',
  },
  '&::placeholder': {
    color: 'text-subtle',
    fontStyle: 'italic',
  },
  [InteractiveSelectors.DISABLED]: {
    ...formFieldDisabledStyles,
  },
} as const;

export const formBaseFieldStyles = css(formBaseFieldStylesObject);

const inputWrapper = css({
  margin: '0.25rem 0',
  width: '100%',
  fontWeight: 'normal',
  display: 'flex',
});

export const InputWrapper = styled.div(inputWrapper);

export const formFieldStyles = css({
  ...formBaseFieldStylesObject,
  ...formFieldPaddingStyles,
  lineHeight: 'base',
  [InteractiveSelectors.FOCUS]: formFieldFocusStyles,
});

export const conditionalStyles = variant({
  variants: {
    /* Error is a 2px `text-error` outline at rest, not only on focus. */
    error: {
      borderColor: 'text-error',
      boxShadow: `inset 0 0 0 1px ${theme.colors['text-error']}`,
      [InteractiveSelectors.HOVER]: {
        borderColor: 'text-error',
      },
      [InteractiveSelectors.FOCUS]: {
        borderColor: 'text-error',
        boxShadow: `inset 0 0 0 1px ${theme.colors['text-error']}`,
      },
    },
    /* An edited field keeps its `border-default` outline. */
    activated: { borderColor: 'border-default' },
  },
});

export const conditionalStyleState = (error: boolean, activated: boolean) => {
  return error ? 'error' : activated ? 'activated' : undefined;
};

export const inputSizeStyles = variant({
  prop: 'inputSize',
  defaultVariant: 'md',
  base: {
    px: 8,
  },
  variants: {
    md: {
      ...formFieldPaddingStyles,
    },
    sm: {
      py: 3 as any,
    },
    smFile: {
      py: 2 as any,
    },
  },
});

import styled from '@emotion/styled';
import { states, variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';

import { ButtonBase } from '../ButtonBase';
import type { TabElementStyleProps } from './props';
import { tabElementBaseProps, TabSelectors } from './props';

export interface TabButtonProps
  extends StyleProps<typeof tabVariants>,
    StyleProps<typeof tabStates>,
    TabElementStyleProps {}

const tabSelectedStyles = {
  color: 'text-default',
  fontWeight: 'title',
  pt: 12,
  pb: 8,
  borderBottomWidth: 4,
  borderColor: 'action-primary',
} as const;

const focusVisibleStyles = {
  [TabSelectors.FOCUS_VISIBLE + TabSelectors.BEFORE]: {
    content: '""',
    border: 2,
    borderColor: 'action-primary',
    position: 'absolute',
    inset: 0,
    zIndex: 0,
    borderRadiusTop: 'md',
    borderRadiusBottom: 'none',
  },
} as const;

export const tabVariants = variant({
  base: {
    position: 'relative',
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    borderRadius: 'none',
    px: 24,
    textOverflow: 'ellipsis',
    color: 'text-default',
    font: 'inherit',
    cursor: 'pointer',
    zIndex: 1,
    [TabSelectors.DISABLED]: {
      opacity: 0.25,
      cursor: 'not-allowed',
    },
    ...focusVisibleStyles,
  },
  variants: {
    /* Unselected labels are `text-subtle`; hover is a veil. */
    standard: {
      background: 'none',
      color: 'text-subtle',
      borderColor: 'border-subtle',
      borderLeft: 'none',
      borderRight: 'none',
      borderTop: 'none',
      borderBottomStyle: 'solid',
      borderBottomWidth: 1,
      fontSize: 16,
      fontWeight: 400,
      pt: 12,
      pb: 11 as 12, // border + padding = 12px
      [TabSelectors.HOVER]: {
        bg: 'state-hover',
        borderRadiusTop: 'md',
        borderRadiusBottom: 'none',
      },
      [TabSelectors.SELECTED]: {
        ...tabSelectedStyles,
        fontWeight: 'bold',
      },
    },
    block: {
      fontWeight: 'normal',
      fontSize: 14,
      py: 12,
      [TabSelectors.SELECTED]: {
        bg: 'surface-raised',
        fontWeight: 'bold',
      },
    },
  },
});

export const tabStates = states({
  selected: {
    ...tabSelectedStyles,
  },
});

export const TabButton = styled(ButtonBase)<TabButtonProps>(
  tabVariants,
  tabStates,
  tabElementBaseProps
);

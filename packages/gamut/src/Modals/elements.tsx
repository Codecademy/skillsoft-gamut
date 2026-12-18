import styled from '@emotion/styled';
import { variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';

import { PatternBackdrop } from '../PatternBackdrop/PatternBackdrop';
import { focusVisibleStyle } from '../utils';
import { depthShadow } from '../utils/elevation';

const modalFocusVisibleStyle = focusVisibleStyle();

const sizeVariant = variant({
  prop: 'size',
  defaultVariant: 'sm',
  base: { maxWidth: 'calc(100vw - 4rem)', maxHeight: 'calc(100vh - 4rem)' },
  variants: {
    sm: { width: '400px', minHeight: '170px' },
    md: { width: '540px', minHeight: '240px' },
    lg: { width: '680px', minHeight: '310px' },
    fluid: {
      width: 'max-content',
    },
  },
});

const layoutVariant = variant({
  prop: 'layout',
  defaultVariant: 'standard',
  base: {
    borderRadius: 'sm',
    p: 24,
    columnGap: 16,
    display: 'grid',
    gridTemplateColumns: '1fr min-content 2rem',
    gridTemplateRows: 'max-content 1fr max-content',
    ...modalFocusVisibleStyle,
  },
  variants: {
    standard: {
      gridTemplateAreas: `'title title close'
      'content content content'
      'content content content'`,
    },
    dialog: {
      gridTemplateAreas: `'title title close'
      'content content content'
      'cancel confirm confirm'`,
    },
  },
});
export interface ModalContainerProps
  extends StyleProps<typeof sizeVariant>,
    StyleProps<typeof layoutVariant> {}

// Modal and Dialog block the page, so they take the `high` depth over the scrim.
export const ModalContainer = styled(PatternBackdrop)<ModalContainerProps>(
  depthShadow('high'),
  sizeVariant,
  layoutVariant
);

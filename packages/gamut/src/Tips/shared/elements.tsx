import styled from '@emotion/styled';
import { css, states, theme, timing } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';

import { Box, FlexBox } from '../../Box';
import { Selectors } from '../../ButtonBase/ButtonBase';
import { Popover } from '../../Popover';
import { typographyStyleVariants } from '../../Typography/variants';
import { raisedShadow } from '../../utils/elevation';
import {
  inlineToolTipBodyAlignments,
  narrowWidth,
  toolTipBodyCss,
  tooltipCenteredPadding,
  toolTipWidthRestrictions,
} from './styles/styles';

const tipWrapperStyles = {
  position: 'relative',
  display: 'inline-flex',
  overflowWrap: 'break-word',
} as const;

/* ToolTip holds a short phrase, so its text is smaller than the shared tip body. */
const toolTipTextStyles = typographyStyleVariants['p-xsmall'];

const floatingTipTextStates = states({
  isHoverType: { alignItems: 'flexStart' },
  isToolType: toolTipTextStyles,
  /*
   * Subtract 2x padding to account for the padding within
   * the tooltip since this is the inner text wrapper
   */
  narrow: { width: narrowWidth - tooltipCenteredPadding * 2 },
  horizNarrow: { maxWidth: narrowWidth - tooltipCenteredPadding * 2 },
});

const inlineTipStates = states({
  inheritDims: { height: 'inherit', width: 'inherit' },
});

const toolTipWrapperStates = states({
  dismissed: {
    '&:hover > [data-tooltip-body], &:has(:focus-visible) > [data-tooltip-body]':
      {
        opacity: 0,
        visibility: 'hidden',
        transition: 'none',
      },
  },
});

export const FloatingTipTextWrapper = styled(FlexBox)<
  StyleProps<typeof floatingTipTextStates>
>(
  css({
    flexDirection: 'column',
    overflowWrap: 'break-word',
  }),
  floatingTipTextStates
);

export const ToolTipWrapper = styled.div<
  StyleProps<typeof inlineTipStates> & StyleProps<typeof toolTipWrapperStates>
>(
  css({
    '&:hover > [data-tooltip-body], &:has(:focus-visible) > [data-tooltip-body]':
      {
        opacity: 1,
        transition: `opacity ${timing.fast} ${timing.base}`,
        visibility: 'visible',
      },
    ...tipWrapperStyles,
  }),
  inlineTipStates,
  toolTipWrapperStates
);

export const InfoTipWrapper = styled.div(
  css({
    ...tipWrapperStyles,
  })
);

export const TargetContainer = styled(Box)(
  css({
    cursor: 'pointer',
    border: 'none',
    background: 'none',
    padding: 0,
    /* The focus ring is the element's own outline, so it follows the element's radius. */
    [Selectors.FOCUS_VISIBLE]: {
      outline: `2px solid ${theme.colors['action-primary']}`,
      outlineOffset: '2px',
    },
  })
);

const inlineTipBodyStates = states({
  isToolType: toolTipTextStyles,
  horizNarrow: { maxWidth: narrowWidth },
});

export const TipBody = styled(Box)<
  StyleProps<typeof inlineToolTipBodyAlignments> &
    StyleProps<typeof inlineTipBodyStates>
>(
  css({ ...toolTipBodyCss }),
  raisedShadow,
  inlineToolTipBodyAlignments,
  inlineTipBodyStates
);

export const FloatingTipBody = styled(Popover)<
  StyleProps<typeof toolTipWidthRestrictions>
>(toolTipWidthRestrictions);

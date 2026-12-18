import styled from '@emotion/styled';
import { MiniDeleteIcon } from '@skillsoft/gamut-icons';
import type { StyleProps } from '@skillsoft/variance';

import { Anchor } from '../Anchor';
import { Box, FlexBox } from '../Box';
import { IconButton } from '../Button';
import { Text } from '../Typography';
import {
  anchorSizeVariants,
  anchorVariants,
  defaultMiniDeleteIconStyling,
  dismissButtonLargeStyling,
  dismissButtonStyling,
  largeMiniDeleteIconStyling,
  outlineStates,
  outlineStyling,
  tagTextStyling,
  tagUsageVariants,
  tagWrapperStates,
  textSizeVariants,
} from './styles';
import type {
  BaseTagProps,
  DismissButtonProps,
  TagAnchorProps,
  TagTextProps,
} from './types';
import { tagProps } from './types';

export const Outline = styled(FlexBox)<StyleProps<typeof outlineStates>>(
  outlineStyling,
  outlineStates
);

export const TagLabelWrapper = styled(Box)<BaseTagProps>(
  tagProps,
  tagUsageVariants,
  tagWrapperStates
);

export const DismissButton = styled(IconButton)<DismissButtonProps>(
  dismissButtonStyling,
  dismissButtonLargeStyling
);

export const TagAnchor = styled(Anchor)<TagAnchorProps>(
  anchorSizeVariants,
  anchorVariants
);

export const TagText = styled(Text)<TagTextProps>(
  tagTextStyling,
  textSizeVariants
);

export const DefaultMiniDeleteIcon = styled(MiniDeleteIcon)(
  defaultMiniDeleteIconStyling
);
export const LargeMiniDeleteIcon = styled(MiniDeleteIcon)(
  largeMiniDeleteIconStyling
);

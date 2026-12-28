import styled from '@emotion/styled';
import { CheckerDense } from '@skillsoft/gamut-patterns';
import { css, variant } from '@skillsoft/gamut-styles';
import { useMemo } from 'react';

import { Anchor } from '../../Anchor';
import { Box, FlexBox, GridBox } from '../../Box';
import { InteractiveSelectors } from '../../ButtonBase/ButtonBase';
import { Shimmer } from '../../Loading/Shimmer';
import { patternContainerBaseStyles } from '../../Popover/styles/pattern';
import { Text } from '../../Typography';
import { checkerPatternColor, useCheckerPattern } from '../../utils/elevation';
import type {
  PreviewTipContent,
  TipPlacementComponentProps,
} from '../shared/types';
import {
  avatarColumnTemplate,
  avatarGridTemplate,
  defaultGridTemplate,
  getShadowAlignment,
} from './styles';

export const PreviewTipAnchor = styled(Anchor)(
  variant({
    defaultVariant: 'anchor',
    prop: 'tipType',
    variants: {
      anchor: {
        textDecorationStyle: 'dotted',
        [InteractiveSelectors.HOVER]: {
          textDecoration: 'underline',
          textDecorationStyle: 'solid',
        },
      },
      avatar: {
        borderRadius: 'lg',
        [InteractiveSelectors.HOVER]: {
          bg: 'state-hover',
        },
      },
    },
  })
);

const PreviewTipBodyShimmer = ({
  avatar,
  truncateLines = 4,
}: Pick<PreviewTipContent, 'avatar' | 'truncateLines'>) => {
  const lineHeight = 24;
  const height = avatar ? lineHeight : (truncateLines as number) * lineHeight;
  const width = avatar ? '5.5rem' : '100%';
  return (
    <>
      <Shimmer height={lineHeight} width="4.5rem" />
      <Shimmer height={height} width={width} />
    </>
  );
};

type PreviewTipContentsProps = Pick<TipPlacementComponentProps, 'info'> &
  PreviewTipContent;

export const PreviewTipContents: React.FC<PreviewTipContentsProps> = ({
  avatar,
  loading,
  info,
  overline,
  truncateLines = 4,
  username,
}) => {
  const gridTemplateAreas = useMemo(() => {
    if (!avatar) return defaultGridTemplate;

    let avatarGridTemplateString = '';

    [info, overline, username].forEach((el) => {
      if (el)
        avatarGridTemplateString = avatarGridTemplateString.concat(
          `\n`,
          avatarGridTemplate
        );
    });

    return avatarGridTemplateString;
  }, [avatar, info, overline, username]);

  const contents = useMemo(() => {
    return loading ? (
      <PreviewTipBodyShimmer avatar={avatar} truncateLines={truncateLines} />
    ) : (
      <>
        {overline && (
          <Text fontFamily="accent" textColor="text-subtle" variant="p-small">
            {overline}
          </Text>
        )}
        {username && (
          <Text fontWeight="title" variant="p-base">
            {username}
          </Text>
        )}
        <Text
          as="p"
          truncate="ellipsis"
          truncateLines={truncateLines ?? 4}
          variant="p-base"
        >
          {info}
        </Text>
      </>
    );
  }, [loading, avatar, info, overline, truncateLines, username]);

  return (
    <GridBox
      gridTemplateAreas={gridTemplateAreas}
      gridTemplateColumns={avatar ? avatarColumnTemplate : '1fr'}
      rowGap={4}
    >
      {avatar && (
        <FlexBox aria-hidden center gridArea="avatar" pr={12}>
          <Box height={40} width={40}>
            {avatar}
          </Box>
        </FlexBox>
      )}
      {contents}
    </GridBox>
  );
};

type PreviewTipShadowProps = Pick<
  TipPlacementComponentProps,
  'alignment' | 'zIndex'
>;

export const PreviewTipPattern = styled(Box)(
  css({
    height: 'calc(100% - 12px)',
    ...patternContainerBaseStyles,
  })
);

export const PreviewTipShadow: React.FC<PreviewTipShadowProps> = ({
  alignment,
  zIndex,
}) => {
  const shadowAlignment = getShadowAlignment(alignment);
  const showPattern = useCheckerPattern();

  if (!showPattern) return null;

  return (
    <PreviewTipPattern
      aria-hidden
      color={checkerPatternColor}
      zIndex={zIndex ? zIndex - 2 : -1}
      {...shadowAlignment}
    >
      <CheckerDense />
    </PreviewTipPattern>
  );
};

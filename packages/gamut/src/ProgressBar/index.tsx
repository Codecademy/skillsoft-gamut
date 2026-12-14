import styled from '@emotion/styled';
import type { PatternProps } from '@skillsoft/gamut-patterns';
import { css, variant } from '@skillsoft/gamut-styles';
import * as React from 'react';

import { Box } from '../Box';
import { Text } from '../Typography';

export type ProgressBarProps = {
  /**
   * Whether to increase size and display the percentage as text.
   */
  size?: 'sm' | 'md' | 'lg' | 'xl';

  /**
   * Minimum amount of the bar to fill in visually.
   */
  minimumPercent?: number;

  /**
   * How much of the bar to fill in, as a number in [0, 100].
   */
  percent: number;

  /**
   * Whether to flatten the bottom or top of the progress bar.
   */
  flat?: 'flat-bottom' | 'flat-top';

  /**
   * Pattern component to use as a background.
   */
  pattern?: React.ComponentType<PatternProps>;
};

const progressBarFlatVariants = variant({
  defaultVariant: 'default',
  prop: 'flat',
  variants: {
    'flat-bottom': {
      borderRadiusBottom: 'none',
    },
    'flat-top': {
      borderRadiusTop: 'none',
    },
    default: {},
  },
});

const progressBarSizeVariants = variant({
  defaultVariant: 'sm',
  prop: 'size',
  base: {
    display: 'flex',
    overflow: 'hidden',
    position: 'relative',
  },
  variants: {
    sm: {
      height: '6px',
      borderRadius: 'sm',
    },
    md: {
      height: '8px',
      borderRadius: 'md',
    },
    lg: {
      height: '18px',
      borderRadius: 'lg',
      fontSize: 14,
    },
    xl: {
      height: '36px',
      borderRadius: 'xl',
    },
  },
});

/* Design's progress map: one sunken track for every bar. */
const progressBarTrack = css({
  borderWidth: '1px',
  borderStyle: 'solid',
  bg: 'surface-sunken',
  borderColor: 'border-default',
});

const progressBarBackgroundOverride = variant({
  defaultVariant: 'none',
  prop: 'backgroundOverride',
  variants: {
    pattern: {
      bg: 'transparent',
    },
    none: {},
  },
});

const progressBarBar = css({
  alignItems: 'center',
  height: '100%',
  display: 'flex',
  transition: 'width 0.5s',
  position: 'relative',
  bg: 'text-default',
  textColor: 'text-inverse',
});

type ProgressBarElementProps = Pick<ProgressBarProps, 'size' | 'flat'>;

type ProgressBarElementWrapperProps = ProgressBarElementProps & {
  backgroundOverride: 'pattern' | 'none';
};

const ProgressBarWrapper = styled.div<ProgressBarElementWrapperProps>`
  ${progressBarTrack};
  ${progressBarSizeVariants};
  ${progressBarBackgroundOverride};
  ${progressBarFlatVariants};
`;

const Bar = styled(Box)(progressBarBar);

const DisplayedPercent = styled.span`
  font-weight: bold;
  padding: 0.5rem;
  text-align: end;
  width: 100%;
`;

export const ProgressBar: React.FC<ProgressBarProps> = ({
  flat,
  minimumPercent = 0,
  percent,
  pattern: Pattern,
  size = 'sm',
}) => {
  const id = React.useId();
  return (
    <ProgressBarWrapper
      aria-labelledby={id}
      aria-live="polite"
      backgroundOverride={Pattern ? 'pattern' : 'none'}
      flat={flat}
      role="figure"
      size={size}
    >
      <Text as="label" id={id} screenreader>{`Progress: ${percent}%`}</Text>
      {Pattern && <Pattern position="absolute" width="100%" zIndex={0} />}
      <Bar
        borderRadiusBottomRight={flat ? 'none' : 'inherit'}
        borderRadiusTopRight={flat ? 'none' : 'inherit'}
        data-testid="progress-bar-bar"
        width={`${Math.max(minimumPercent, percent)}%`}
      >
        {['lg', 'xl'].includes(size) && (
          <DisplayedPercent aria-hidden>{percent}%</DisplayedPercent>
        )}
      </Bar>
    </ProgressBarWrapper>
  );
};

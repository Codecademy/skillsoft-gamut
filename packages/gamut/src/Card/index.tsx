import { useTheme } from '@emotion/react';
import type { Colors } from '@skillsoft/gamut-styles';
import type { borderRadii } from '@skillsoft/gamut-styles';
import type * as React from 'react';

import { usePatternUnderlay } from '../utils/elevation';
import { DynamicCardWrapper, MotionBox, StaticCardWrapper } from './elements';
import { cardSurfaces, patternFadeInOut, useCardElevation } from './styles';
import type { CardProps } from './types';

type BorderRadiusToken = keyof typeof borderRadii;

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  shadow = 'none',
  isInteractive = false,
  pattern,
  borderRadius,
  width = '100%',
  height = '100%',
  ...rest
}) => {
  const { borderRadii: themeBorderRadii } = useTheme() as unknown as {
    borderRadii: typeof borderRadii;
  };
  const defaultBorderRadius: BorderRadiusToken = isInteractive ? 'md' : 'none';
  const trueBorderRadius = borderRadius ?? defaultBorderRadius;
  /* The active theme's scale, not the shared export: LX Studio's md differs. */
  const resolvedBorderRadius =
    themeBorderRadii[trueBorderRadius as BorderRadiusToken];

  const SelectedWrapper =
    variant === 'default' ? DynamicCardWrapper : StaticCardWrapper;

  /* Only themes with a pattern underlay draw one; elsewhere the card keeps its shadow. */
  const Pattern = usePatternUnderlay(pattern);
  const hasPattern = shadow === 'patternLeft' || shadow === 'patternRight';
  const isOutline = shadow === 'outline';

  const setHoverShadow = useCardElevation(
    shadow,
    resolvedBorderRadius,
    isInteractive
  );

  /* A brand card goes through Background, which picks its content mode. */
  const surface = cardSurfaces[variant as keyof typeof cardSurfaces];
  const gradient =
    variant === 'brand' ? 'var(--gradient-surface-brand)' : undefined;

  const initialVariant = isOutline ? 'initialOutline' : 'initial';
  const animateVariant = isOutline ? 'animateOutline' : 'animate';

  return (
    <MotionBox
      animate={initialVariant}
      height={height}
      initial={initialVariant}
      position="relative"
      whileHover={isInteractive ? animateVariant : ''}
      width={width}
    >
      {hasPattern && Pattern && (
        <MotionBox
          borderRadius={trueBorderRadius}
          color="text-default"
          variants={patternFadeInOut}
        >
          <Pattern
            dimensions={1}
            left={shadow === 'patternLeft' ? '-0.5rem' : undefined}
            position="absolute"
            right={shadow === 'patternRight' ? '-0.5rem' : undefined}
            // eslint-disable-next-line @skillsoft/gamut/no-inline-style
            style={{ borderRadius: 'inherit', color: 'currentcolor' }}
            top=".5rem"
          />
        </MotionBox>
      )}
      <SelectedWrapper
        // setting bg here since Background requires a bg prop
        // the falsy value of '' will not get set since the variant's bg would override it
        bg={variant !== 'default' ? surface : ('' as Colors)}
        border={1}
        borderRadius={trueBorderRadius}
        dimensions={1}
        gradient={gradient}
        isInteractive={isInteractive}
        maxWidth="100%"
        p={16}
        position="relative"
        shadow={shadow}
        variant={variant}
        variants={setHoverShadow}
        {...rest}
      >
        {children}
      </SelectedWrapper>
    </MotionBox>
  );
};

import { useTheme } from '@emotion/react';
import type { Colors } from '@skillsoft/gamut-styles';
import type { borderRadii } from '@skillsoft/gamut-styles';
import type * as React from 'react';

import { DynamicCardWrapper, MotionBox, StaticCardWrapper } from './elements';
import { cardSurfaces, useCardDepth } from './styles';
import type { CardProps } from './types';

type BorderRadiusToken = keyof typeof borderRadii;

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  outline = false,
  isInteractive = false,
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
  // The active theme's scale, not the shared export: LX Studio's md differs.
  const resolvedBorderRadius =
    themeBorderRadii[trueBorderRadius as BorderRadiusToken];

  const SelectedWrapper =
    variant === 'default' ? DynamicCardWrapper : StaticCardWrapper;

  const setHoverShadow = useCardDepth(resolvedBorderRadius, isInteractive);

  // A brand card goes through Background, which picks its content mode.
  const surface = cardSurfaces[variant as keyof typeof cardSurfaces];
  const gradient =
    variant === 'brand' ? 'var(--gradient-surface-brand)' : undefined;

  const initialVariant = outline ? 'initialOutline' : 'initial';
  const animateVariant = outline ? 'animateOutline' : 'animate';

  return (
    <MotionBox
      animate={initialVariant}
      height={height}
      initial={initialVariant}
      position="relative"
      whileHover={isInteractive ? animateVariant : ''}
      width={width}
    >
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
        outline={outline}
        p={16}
        position="relative"
        variant={variant}
        variants={setHoverShadow}
        {...rest}
      >
        {children}
      </SelectedWrapper>
    </MotionBox>
  );
};

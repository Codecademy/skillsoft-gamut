import { useTheme } from '@emotion/react';
import {
  states,
  theme,
  timingValues,
  transitionConcat,
  variant,
} from '@skillsoft/gamut-styles';

import { useHoverLift } from '../utils/elevation';

const SHADOW_OFFSET = 8;
const SHADOW_OFFSET_INITIAL = 6;

const REST_TRANSITION = {
  duration: timingValues.fast / 1000,
  ease: 'easeOut',
} as const;

const HOVER_TRANSITION = {
  duration: timingValues.fast / 1000,
  ease: 'easeIn',
} as const;

/*
 * Design's card map (gamut-brand src/migration.ts, COMPONENTS):
 * two variants replace the old color names. `default` is `surface-raised`
 * (old default, white, beige and navy); `brand` is the featured card on the
 * `surface-brand` gradient (old yellow and hyper). Every card has a
 * `border-subtle` hairline.
 */
export const cardSurfaces = {
  default: 'surface-raised',
  brand: 'surface-brand',
} as const;

export const cardVariants = variant({
  defaultVariant: 'default',
  base: {
    color: 'text-default',
    borderColor: 'border-subtle',
  },
  variants: {
    default: { bg: cardSurfaces.default },
    brand: { bg: cardSurfaces.brand },
  },
});

/*
 * Design's card map, Interactive: on hover, the `state-hover` veil over the
 * card's own fill, with the hover depth (useCardDepth). The shadow
 * and veil show the card is interactive, so the border doesn't change. The
 * veil is a layer behind the content, so it tints the fill (and a brand
 * gradient, which sits on the layer below it) but not the text. It keys off
 * the motion wrapper's hover, the same trigger as the shadow.
 */
export const interactiveStates = states({
  isInteractive: {
    isolation: 'isolate',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      // eslint-disable-next-line @skillsoft/gamut/no-raw-z-index -- local to the card's isolated stacking context
      zIndex: -1,
      borderRadius: 'inherit',
      pointerEvents: 'none',
      transition: transitionConcat(['background-color'], 'fast', 'ease-in'),
    },
    '*:hover > &::after': {
      bg: 'state-hover',
    },
  },
});

export const outlineStates = states({
  outline: {
    // eslint-disable-next-line @skillsoft/gamut/no-raw-box-shadow -- the outline is Codecademy's offset look, not a depth
    boxShadow: `-${SHADOW_OFFSET}px ${SHADOW_OFFSET}px ${theme.colors['background-current']}, -${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 1px ${theme.colors['border-subtle']}`,
  },
});

/*
 * An interactive card sits at the `low` depth and moves to `low-hover` on
 * hover, where it also takes the theme's hover lift (`useHoverLift`). A card
 * that isn't interactive has no shadow (design's card map).
 */
export const useCardDepth = (borderRadius?: string, isInteractive = true) => {
  const { depth } = useTheme();
  const hoverLift = useHoverLift();
  const rest = {
    boxShadow: isInteractive ? depth.low : 'none',
    transform: 'none',
  };
  const hover = {
    boxShadow: depth['low-hover'],
    transform: hoverLift,
  };

  return {
    initial: {
      ...rest,
      borderRadius,
      transition: REST_TRANSITION,
    },
    animate: {
      ...hover,
      borderRadius,
      transition: HOVER_TRANSITION,
    },
    // Outline styles are specific to Codecademy and will not be included in a theme
    initialOutline: {
      ...rest,
      // eslint-disable-next-line @skillsoft/gamut/no-raw-box-shadow -- the outline is Codecademy's offset look, not a depth
      boxShadow: `-${SHADOW_OFFSET_INITIAL}px ${SHADOW_OFFSET_INITIAL}px 0 0px ${theme.colors['background-current']}, -${SHADOW_OFFSET_INITIAL}px ${SHADOW_OFFSET_INITIAL}px 0 1px ${theme.colors['border-subtle']}`,
      borderRadius,
      transition: REST_TRANSITION,
    },
    // The hard offset, drawn in `shadow-key` like the hover depth's.
    animateOutline: {
      ...hover,
      // eslint-disable-next-line @skillsoft/gamut/no-raw-box-shadow -- the outline is Codecademy's offset look, not a depth
      boxShadow: `-${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 0px ${theme.colors['shadow-key']}, -${SHADOW_OFFSET}px ${SHADOW_OFFSET}px 0 1px ${theme.colors['shadow-key']}`,
      borderRadius,
      transition: HOVER_TRANSITION,
    },
  };
};

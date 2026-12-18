import { states, variant } from '@skillsoft/gamut-styles';

import { createVariantsFromAlignments } from '../../Tips/shared/styles/createVariantsUtils';
import { tooltipArrowHeight } from '../../Tips/shared/styles/styles';
import { borderStyles } from './base';
import {
  beakBoxX,
  beakBoxY,
  beakVariantsArray,
  createBeakVariantFromAlignment,
} from './beak';
import {
  createPatternVariantFromAlignment,
  patternVariantArray,
} from './pattern';

export const widthStates = states({
  widthRestricted: {
    minWidth: '4rem',
    maxWidth: '16rem',
  },
});

const beakVariantStyles = createVariantsFromAlignments(
  beakVariantsArray,
  createBeakVariantFromAlignment
);

export const beakVariants = variant({
  base: {
    ...borderStyles,
    background: 'transparent',
    zIndex: 'foreground',
    position: 'fixed',
  },
  prop: 'beak',
  variants: beakVariantStyles,
});

export const beakSize = variant({
  prop: 'size',
  defaultVariant: 'lrg',
  variants: {
    sml: {
      height: tooltipArrowHeight,
      width: tooltipArrowHeight,
    },
    lrg: {
      bg: 'surface-raised',
      height: '20px',
      width: '20px',
    },
  },
});

export const patternVariantStyles = createVariantsFromAlignments(
  patternVariantArray,
  createPatternVariantFromAlignment
);

export const beakBoxVariants = variant({
  base: {
    position: 'absolute',
  },
  variants: {
    above: {
      bottom: -15,
      ...beakBoxX,
    },
    below: {
      top: -15,
      ...beakBoxX,
    },
    center: {
      ...beakBoxY,
    },
  },
});

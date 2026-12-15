import styled from '@emotion/styled';
import { timingValues, variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import { AnimatePresence, motion } from 'framer-motion';

import { BodyPortal } from '../BodyPortal';
import { Box, FlexBox } from '../Box';
import { popoverToolTipBodyAlignments } from '../Tips/shared/styles/styles';
import type { WithChildrenProp } from '../utils';
import { raisedShadow } from '../utils/elevation';
import type { popoverStates } from './styles/base';
import { raisedDivVariants, transformValues } from './styles/base';
import { patternContainerBaseStyles } from './styles/pattern';
import {
  beakBoxVariants,
  beakSize,
  beakVariants,
  patternVariantStyles,
  widthStates,
} from './styles/variants';
import type { PopoverProps } from './types';

export type PopoverVariants = StyleProps<typeof raisedDivVariants> & {
  widthRestricted?: boolean;
};

export const RaisedDiv = styled.div<
  StyleProps<typeof raisedDivVariants> &
    StyleProps<typeof popoverToolTipBodyAlignments> &
    StyleProps<typeof widthStates>
>(popoverToolTipBodyAlignments, raisedDivVariants, raisedShadow, widthStates);

export const Beak = styled(Box)<
  StyleProps<typeof popoverStates> &
    StyleProps<typeof beakVariants> &
    StyleProps<typeof beakSize>
>(beakVariants, beakSize);

export const BeakBox =
  styled(FlexBox)<StyleProps<typeof beakBoxVariants>>(beakBoxVariants);

export const PatternContainer = styled.div(
  variant({
    base: {
      height: '100%',
      ...patternContainerBaseStyles,
    },
    variants: patternVariantStyles,
  })
);

export const PopoverPortal: React.FC<
  Pick<PopoverProps, 'animation' | 'isOpen'> & WithChildrenProp
> = ({ animation, isOpen, ...rest }) =>
  animation ? (
    <AnimatePresence>
      {isOpen && (
        // TEMPORARY: zIndex override to stay above Overlay's default of 3 until GM-624 lands a shared z-index scale
        <BodyPortal zIndex={5}>
          <motion.div
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={{
              delay: timingValues.fast / 1000,
              duration: timingValues.fast / 1000,
            }}
            {...rest}
          />
        </BodyPortal>
      )}
    </AnimatePresence>
  ) : (
    // TEMPORARY: zIndex override to stay above Overlay's default of 3 until GM-624 lands a shared z-index scale
    <BodyPortal zIndex={5} {...rest} />
  );

export type PopoverContainerProps = Pick<PopoverProps, 'position'> & {
  /** Physical side resolved from `PopoverProps['align']`. */
  align?: 'left' | 'right' | 'center';
};

export const PopoverContainer = styled.div<PopoverContainerProps>`
  position: fixed;
  display: flex;
  transform: ${({ position, align }) =>
    position &&
    align &&
    `${transformValues[position]} ${transformValues[align]}`};
`;

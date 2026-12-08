import styled from '@emotion/styled';
import { CheckerDense } from '@skillsoft/gamut-patterns';
import { styledOptions, system } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import { variance } from '@skillsoft/variance';
import type { ComponentProps } from 'react';
import { forwardRef } from 'react';

import { Box } from '../Box';
import { checkerPatternColor, useCheckerPattern } from '../utils/elevation';

const backdropBodyProps = variance.compose(system.layout, system.padding);

const PatternBackdropBody = styled('div', styledOptions)<
  StyleProps<typeof backdropBodyProps>
>(
  system.css({
    position: 'relative',
    zIndex: 'foreground',
    bg: 'surface-raised',
    color: 'text-default',
    border: 1,
    borderColor: 'border-subtle',
    maxWidth: 1,
  }),
  backdropBodyProps
);

type PatternBackdropProps = ComponentProps<typeof PatternBackdropBody>;

/**
 * Internal bordered surface with a bottom-left checker pattern offset.
 * Composed via `styled(PatternBackdrop)` by Toast and Modal; not exported — use those or `Card`.
 */
export const PatternBackdrop = forwardRef<HTMLDivElement, PatternBackdropProps>(
  ({ children, ...rest }, ref) => {
    const showPattern = useCheckerPattern();
    return (
      <Box
        color={checkerPatternColor}
        display="inline-block"
        maxWidth="100%"
        position="relative"
        zIndex="foreground"
      >
        {showPattern && (
          <CheckerDense
            dimensions={1}
            left="-0.5rem"
            position="absolute"
            top="0.5rem"
          />
        )}
        <PatternBackdropBody {...rest} ref={ref}>
          {children}
        </PatternBackdropBody>
      </Box>
    );
  }
);

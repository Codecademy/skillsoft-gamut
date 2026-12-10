import type { StyleProps } from '@skillsoft/variance';
import type { ComponentProps } from 'react';

import type { Box } from '../Box';
import type { WithChildrenProp } from '../utils';
import type { DynamicCardWrapper } from './elements';
import type { cardVariants } from './styles';

export interface CardWrapperProps
  extends StyleProps<typeof cardVariants>,
    WithChildrenProp {
  borderRadius?: ComponentProps<typeof Box>['borderRadius'];
  /** *
   * Optional prop to provide a Card with styling to indicate if is interactive
   * (e.g. a shadow hover effect and 'md' border radius).
   */
  isInteractive?: boolean;
  /**
   * Draws a hard offset outline along the card's bottom and left edges.
   */
  outline?: boolean;
}

export type CardProps = Omit<
  React.ComponentProps<typeof DynamicCardWrapper>,
  'bg'
>;

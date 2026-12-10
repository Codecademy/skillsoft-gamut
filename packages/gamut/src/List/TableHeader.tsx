import type { ComponentProps } from 'react';
import { forwardRef } from 'react';

import { useStickyLift } from '../utils/useScrolledUnder';
import { HeaderRowEl, StickyHeadEl } from './elements';
import { useListContext } from './ListProvider';
import type { PublicListProps } from './types';

export interface TableHeaderProps
  extends Partial<PublicListProps<ComponentProps<typeof HeaderRowEl>>> {}

export const TableHeader = forwardRef<HTMLTableRowElement, TableHeaderProps>(
  ({ children, ...rest }, ref) => {
    const { spacing, scrollable, scrolledUnder, variant } = useListContext();
    const stickyLift = useStickyLift();
    return (
      <StickyHeadEl scrolledUnder={scrolledUnder && stickyLift}>
        <HeaderRowEl
          {...rest}
          ref={ref}
          scrollable={scrollable}
          spacing={spacing}
          variant={variant}
        >
          {children}
        </HeaderRowEl>
      </StickyHeadEl>
    );
  }
);

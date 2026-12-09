import type * as React from 'react';

import { Box } from '../../../Box';
import type { WithChildrenProp } from '../../../utils';
import {
  checkerPatternColor,
  usePatternUnderlay,
} from '../../../utils/elevation';

// A floating surface: `surface-raised` with a `border-subtle` edge, at the `medium` depth.
export const CalendarWrapper: React.FC<WithChildrenProp> = ({ children }) => {
  const Pattern = usePatternUnderlay();
  return (
    <Box color={checkerPatternColor} position="relative" width="max-content">
      {Pattern && <Pattern left={8} position="absolute" top={8} />}
      <Box
        bg="surface-raised"
        border={1}
        borderColor="border-subtle"
        borderRadius="sm"
        boxShadow="medium"
        color="text-default"
        position="relative"
        zIndex="foreground"
      >
        {children}
      </Box>
    </Box>
  );
};

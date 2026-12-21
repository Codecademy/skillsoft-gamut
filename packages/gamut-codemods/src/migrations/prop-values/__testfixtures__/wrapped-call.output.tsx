import { Box } from '@skillsoft/gamut';
import { AccessibleStrokeButton } from './stroke-wrapper';

export const Panel = () => (
  <Box>
    <AccessibleStrokeButton /* prop-values: AccessibleStrokeButton wraps StrokeButton, and its size 'small' is now 'sm'. The call was not converted, so set it by hand. */ size="small">Go</AccessibleStrokeButton>
  </Box>
);

import { Box } from '@skillsoft/gamut';
import Wrapped from './forward-wrapper';

export const Panel = () => (
  <Box>
    <Wrapped /* prop-values: Wrapped wraps DatePicker, and its inputSize 'small' is now 'sm'. The call was not converted, so set it by hand. */ inputSize="small" />
  </Box>
);
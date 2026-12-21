import { Box } from '@skillsoft/gamut';
import { css } from '@skillsoft/gamut-styles';

export const Plain = () => <Box background="white">plain</Box>;
export const Role = () => <Box background="surface-raised">role</Box>;
export const Shade = css({ background: 'white' });
export const Surface = css({ background: 'surface-raised' });

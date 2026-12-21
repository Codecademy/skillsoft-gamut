import { Box } from '@skillsoft/gamut';
import { css } from '@skillsoft/gamut-styles';

export const Plain = () => <Box background="white">plain</Box>;
export const Role = () => <Box background="surface-raised">role</Box>;
export const Shade = css({ background: 'white' });
export const Surface = css({ background: 'surface-raised' });
export const Scrim = () => <Box background="rgba(0, 0, 0, 0.6)">scrim</Box>;
export const Clash = () => <Box background="white" bg="surface-raised">clash</Box>;
export const Navy = () => <Box background="navy-800">navy</Box>;

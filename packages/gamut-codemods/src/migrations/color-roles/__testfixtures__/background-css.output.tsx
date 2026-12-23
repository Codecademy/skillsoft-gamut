import { Box } from '@skillsoft/gamut';
import { css } from '@skillsoft/gamut-styles';

export const Plain = () => <Box bg="surface-raised">plain</Box>;
export const Role = () => <Box bg="surface-raised">role</Box>;
export const Shade = css({ bg: 'surface-raised' });
export const Surface = css({ bg: 'surface-raised' });
export const Scrim = () => <Box background="rgba(0, 0, 0, 0.6)">scrim</Box>;
export const Clash = () => <Box /* color-roles: `background="white"` and `bg` are both set on this element. Gamut has no `background` prop, so keep the one you mean and delete this comment. */ background="white" bg="surface-raised">clash</Box>;
export const Navy = () => <Box background="navy-800">navy</Box>;

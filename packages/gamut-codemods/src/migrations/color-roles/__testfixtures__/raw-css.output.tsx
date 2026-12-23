import { Background, Box } from '@skillsoft/gamut';
import { css } from '@skillsoft/gamut-styles';

export const Hero = () => <Background bg="black">hero</Background>;
export const Dim = () => <Box bg="rgba(0, 0, 0, 0.6)" color="#fff">dim</Box>;
export const Shade = css({ background: 'rgba(0,0,0,.6)', color: '#fff' });

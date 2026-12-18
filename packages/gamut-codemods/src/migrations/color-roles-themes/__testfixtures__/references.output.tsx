import { codecademyTheme, GamutProvider } from '@codecademy/gamut-styles';

export const opts = { coreTheme: 1, other: codecademyTheme };
export const read = opts.coreTheme;
export const App = ({ c }: any) => <GamutProvider theme={codecademyTheme}>{c}</GamutProvider>;

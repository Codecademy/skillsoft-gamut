import { coreTheme, GamutProvider } from '@codecademy/gamut-styles';

export const opts = { coreTheme: 1, other: coreTheme };
export const read = opts.coreTheme;
export const App = ({ c }: any) => <GamutProvider theme={coreTheme}>{c}</GamutProvider>;

import { GamutProvider, codecademyTheme as theme, codecademyTheme as gt } from '@codecademy/gamut-styles';

export const App = ({ children }: any) => <GamutProvider theme={theme}>{children}</GamutProvider>;
export const Other = ({ children }: any) => <GamutProvider theme={gt}>{children}</GamutProvider>;

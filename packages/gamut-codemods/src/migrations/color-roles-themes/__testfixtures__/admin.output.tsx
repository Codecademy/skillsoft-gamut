import { codecademyTheme, GamutProvider } from '@skillsoft/gamut-styles';
import type { GamutThemeShape } from '@skillsoft/gamut-styles';

export const App = () => <GamutProvider theme={codecademyTheme} />;

export type Shape = GamutThemeShape;

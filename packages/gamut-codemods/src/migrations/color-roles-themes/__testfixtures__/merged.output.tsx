import {
  gamutTheme,
  GamutProvider,
} from '@skillsoft/gamut-styles';
import type { GamutTheme } from '@skillsoft/gamut-styles';

export const themes = [gamutTheme, gamutTheme, gamutTheme];

export const App = () => <GamutProvider theme={gamutTheme} />;

export type Typed = GamutTheme | GamutTheme;

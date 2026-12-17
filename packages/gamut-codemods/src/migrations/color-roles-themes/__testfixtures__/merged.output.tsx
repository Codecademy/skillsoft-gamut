import {
  codecademyTheme,
  GamutProvider,
  gamutTheme,
} from '@skillsoft/gamut-styles';
import type { GamutTheme } from '@skillsoft/gamut-styles';

export const themes = [codecademyTheme, gamutTheme, codecademyTheme];

export const App = () => <GamutProvider theme={codecademyTheme} />;

export type Typed = GamutTheme | GamutTheme;

import {
  gamutTheme,
  GamutProvider,
  codecademyTheme,
} from '@skillsoft/gamut-styles';
import type { GamutTheme } from '@skillsoft/gamut-styles';

export const themes = [gamutTheme, gamutTheme, codecademyTheme];

export const App = () => <GamutProvider />;

export type Typed = GamutTheme | GamutTheme;

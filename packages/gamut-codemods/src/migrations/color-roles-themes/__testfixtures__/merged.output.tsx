import {
  gamutTheme,
  GamutProvider,
} from '@skillsoft/gamut-styles';
import type { GamutTheme } from '@skillsoft/gamut-styles';

export const themes = [gamutTheme, gamutTheme, gamutTheme];

export const App = () => <GamutProvider />;

export type Typed = GamutTheme | GamutTheme;

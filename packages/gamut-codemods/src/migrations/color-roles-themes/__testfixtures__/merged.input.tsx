import {
  adminTheme,
  GamutProvider,
  percipioTheme,
  platformTheme,
} from '@skillsoft/gamut-styles';
import type { /* color-roles: 'CoreTheme' typed the old core theme, which has no color roles. Brand themes share one shape, typed by 'GamutTheme': use that type, and keep the theme the app already uses. The brand is a per-app choice, and changing it changes the spacing scale. */ CoreTheme } from '@skillsoft/gamut-styles';
import type { LxStudioTheme } from '@skillsoft/gamut-styles';

export const themes = [adminTheme, percipioTheme, platformTheme];

export const App = () => <GamutProvider theme={adminTheme} />;

export type Typed = LxStudioTheme | CoreTheme;

import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const compact = createTheme(gamutTheme).addColors({
  /* color-roles: lxStudioPalette spread was removed, since the palette no longer exists. Theme values in this chain that named its colors stop resolving after that, so pick a role for each. */ 
  'brand-accent': '#ff8800',
});

import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const last = createTheme(gamutTheme).addColors({
  'brand-accent': '#ff8800',
  /* color-roles: lxStudioPalette spread was removed, since the palette no longer exists. Theme values in this chain that named its colors stop resolving after that, so pick a role for each. */ 
});

export const only = createTheme(gamutTheme).addColors({ /* color-roles: lxStudioPalette spread was removed, since the palette no longer exists. Theme values in this chain that named its colors stop resolving after that, so pick a role for each. */  });

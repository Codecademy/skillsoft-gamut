import { createTheme, gamutTheme, lxStudioPalette } from '@skillsoft/gamut-styles';

export const last = createTheme(gamutTheme).addColors({
  'brand-accent': '#ff8800',
  ...lxStudioPalette,
});

export const only = createTheme(gamutTheme).addColors({ ...lxStudioPalette });

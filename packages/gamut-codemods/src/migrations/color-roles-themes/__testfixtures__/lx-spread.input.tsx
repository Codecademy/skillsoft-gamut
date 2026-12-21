import { createTheme, gamutTheme, lxStudioPalette } from '@skillsoft/gamut-styles';

export const compact = createTheme(gamutTheme).addColors({
  ...lxStudioPalette,
  'brand-accent': '#ff8800',
});

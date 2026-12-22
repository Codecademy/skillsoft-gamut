import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const compact = createTheme(gamutTheme).addColors({
  /* color-roles: lxStudioPalette was spread into this theme, and the palette is removed. Pick a gamutTheme color role for each color this chain took from it, then delete this comment. */ 
  'brand-accent': '#ff8800',
});

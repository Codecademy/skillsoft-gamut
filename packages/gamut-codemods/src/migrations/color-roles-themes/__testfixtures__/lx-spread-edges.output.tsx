import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const last = createTheme(gamutTheme).addColors({
  'brand-accent': '#ff8800',
  /* color-roles: lxStudioPalette was spread into this theme, and the palette is removed. Pick a gamutTheme color role for each color this chain took from it, then delete this comment. */ 
});

export const only = createTheme(gamutTheme).addColors({ /* color-roles: lxStudioPalette was spread into this theme, and the palette is removed. Pick a gamutTheme color role for each color this chain took from it, then delete this comment. */  });

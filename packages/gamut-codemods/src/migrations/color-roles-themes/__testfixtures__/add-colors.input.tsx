import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme)
  .addColors({ 'surface-raised': '#252525', 'brand-accent': '#ff8800' })
  .addColorModes('dark', {
    dark: { text: '#ffffff', background: '#000000' },
  });

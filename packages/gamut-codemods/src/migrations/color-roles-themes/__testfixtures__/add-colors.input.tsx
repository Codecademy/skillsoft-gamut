import { addColorModes, addColors, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = addColors(gamutTheme, {
  'surface-raised': '#252525',
  'brand-accent': '#ff8800',
});

export const dark = addColorModes('dark', {
  dark: { text: '#ffffff', background: '#000000' },
});

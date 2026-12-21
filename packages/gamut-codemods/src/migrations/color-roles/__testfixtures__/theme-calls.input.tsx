import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme).addColorModes('dark', {
  dark: { text: '#ffffff', success: 'green-900', background: 'rgba(0, 0, 0, 0.6)' },
});

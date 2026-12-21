import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme).addColorModes('dark', {
  dark: {
    border: { primary: 'white-200', secondary: 'white-100', tertiary: 'white-100', disabled: 'white-100' },
  },
});

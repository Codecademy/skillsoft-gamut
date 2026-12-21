import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme)
  .addColors({
    'surface-base': '#1e1e1e',
    'surface-hover': '#333333',
  })
  .addColorModes('dark', {
    dark: {
      text: { _: 'white', accent: 'beige' },
      background: { _: 'surface-base', warning: 'yellow-900' },
      secondary: { hover: 'surface-hover', bogus: 'not-a-name' },
    },
  })
  .addScale('borders', ({ colors }) => ({
    1: `1px solid ${colors['border-primary']}`,
    2: `2px solid ${colors['text-secondary']}`,
  }));

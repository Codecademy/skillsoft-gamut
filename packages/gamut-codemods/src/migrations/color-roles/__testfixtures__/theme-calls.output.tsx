import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme).addColorModes('dark', {
  dark: { text: '#ffffff', /* color-roles: 'green-900' is an old palette color with no role of its own, used as the `success` theme color. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ success: 'green-900', background: 'rgba(0, 0, 0, 0.6)' },
});

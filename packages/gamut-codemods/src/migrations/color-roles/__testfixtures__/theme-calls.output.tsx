import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme).addColorModes('dark', {
  dark: { text: '#ffffff', /* color-roles: 'green-900' is an old palette color with no role of its own, used as the `success` theme color. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ success: 'green-900', background: 'rgba(0, 0, 0, 0.6)' },
});

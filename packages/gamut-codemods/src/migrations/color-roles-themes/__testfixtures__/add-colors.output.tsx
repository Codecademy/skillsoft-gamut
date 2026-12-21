import { addColorModes, addColors, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = /* color-roles: addColors sets 'surface-raised'. 'surface-raised' replaces that role in every mode, so each surface that uses it changes. Rename the key, then delete this comment. */ addColors(gamutTheme, {
  'surface-raised': '#252525',
  'brand-accent': '#ff8800',
});

export const dark = /* color-roles: addColorModes sets 'text', 'background'. 'text', 'background' is an old color name, not a role. Rename the key, then delete this comment. */ addColorModes('dark', {
  dark: { text: '#ffffff', background: '#000000' },
});

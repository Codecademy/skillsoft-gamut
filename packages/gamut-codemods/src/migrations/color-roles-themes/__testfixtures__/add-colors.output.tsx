import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme)
  /* color-roles: addColors sets 'surface-raised'. That role is replaced in every mode, so each surface that uses it changes. Use a name that isn't a role, or move the value into the dark mode in addColorModes, then delete this comment. */ .addColors({ 'surface-raised': '#252525', 'brand-accent': '#ff8800' })
  /* color-roles: addColorModes sets 'text', 'background'. Those are old color names, not roles. Rename the keys, then delete this comment. */ .addColorModes('dark', {
    dark: { text: '#ffffff', background: '#000000' },
  });
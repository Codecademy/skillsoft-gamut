import { pxRem } from '../styles/pxRem';

export const fontAccent = `"Suisse", "Apercu", -apple-system, BlinkMacSystemFont,
"Segoe UI", "Roboto", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans",
"Helvetica Neue", sans-serif`;

export const fontBase = `"Apercu", -apple-system, BlinkMacSystemFont, "Segoe UI",
"Roboto", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue",
sans-serif`;

export const fontMonospace = `Monaco, Menlo, "Ubuntu Mono", "Droid Sans Mono", Consolas,
monospace`;

export const fontSystem = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Ubuntu",
"Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif`;

export const fontPercipioAccent = `"Skillsoft Sans", -apple-system, BlinkMacSystemFont, "Segoe UI",
"Roboto", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue",
sans-serif`;

export const fontPercipioBase = `"Skillsoft Text", -apple-system, BlinkMacSystemFont, "Segoe UI",
"Roboto", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue",
sans-serif`;

export const fontFamily = {
  accent: fontAccent,
  base: fontBase,
  monospace: fontMonospace,
  system: fontSystem,
} as const;

/*
  50 and 42 are the mobile (below the sm breakpoint) sizes for title-xxl and
  title-xl. They are responsive overrides, not desktop steps.
*/
export const fontSize = {
  62: pxRem(62),
  50: pxRem(50),
  46: pxRem(46),
  42: pxRem(42),
  34: pxRem(34),
  28: pxRem(28),
  24: pxRem(24),
  20: pxRem(20),
  18: pxRem(18),
  16: pxRem(16),
  14: pxRem(14),
  12: pxRem(12),
} as const;

export const lineHeight = {
  base: 1.5,
  spacedTitle: 1.3,
  title: 1.2,
} as const;

export const fontWeight = {
  base: 400,
  title: 700,
  700: 700,
  400: 400,
} as const;

/** Title/bold semantic tokens use 500 (Medium), matching Skillsoft + Percipio Roboto webfonts. */
export const fontWeightMediumTitle = {
  ...fontWeight,
  title: 500,
  bold: 500,
  500: 500,
} as const;

export const percipioFontFamily = {
  accent: fontPercipioAccent,
  base: fontPercipioBase,
  monospace: '"Roboto Mono", monospace',
  system: '"Roboto", sans-serif',
} as const;

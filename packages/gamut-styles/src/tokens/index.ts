/*
 * @skillsoft/gamut-styles/tokens — the color system as plain data.
 *
 * No Emotion, React or variance: safe to import anywhere. The same tokens ship
 * as CSS (`@skillsoft/gamut-styles/tokens/<theme>.css`, and `tokens.css` for
 * the default theme) and DTCG JSON
 * (`@skillsoft/gamut-styles/tokens/<theme>/{palette,light,dark}.tokens.json`).
 * Each theme's are complete on their own.
 */
export * from './generated/gamut/values';
/* Every theme, by name: `colorThemes.codecademy.palette`, `colorThemes.gamut.tokensCss`, … */
export * as colorThemes from './generated';

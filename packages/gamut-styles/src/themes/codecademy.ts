import * as values from '../tokens/generated/codecademy/values';
import { fontFamily, fontWeight, offsetDepth } from '../variables';
import { buildTheme } from './buildTheme';

/*
 * Codecademy: old core rebuilt as a theme of the generated color
 * system (@skillsoft/gamut-system themes/codecademy.ts). Fonts and weights are old
 * core's, unchanged; depth is old core's hard offset, drawn in the shadow
 * roles. Lives next to `gamutTheme` until the
 * rebuild is signed off.
 */
export const codecademyTheme = buildTheme(values, {
  name: 'codecademy',
  fontFamily,
  fontWeight,
  depth: offsetDepth,
});

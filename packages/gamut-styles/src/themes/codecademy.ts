import * as values from '../tokens/generated/codecademy/values';
import { fontFamily, fontWeight, offsetElevation } from '../variables';
import { createBrandTheme } from './createBrandTheme';

/*
 * Codecademy: old core rebuilt as a brand of the generated color
 * system (@skillsoft/gamut-system brands/codecademy.ts). Fonts and weights are old
 * core's, unchanged; elevation is old core's hard offset, drawn in the shadow
 * roles. Lives next to `gamutTheme` until the
 * rebuild is signed off.
 */
export const codecademyTheme = createBrandTheme(values, {
  name: 'codecademy',
  fontFamily,
  fontWeight,
  elevation: offsetElevation,
});

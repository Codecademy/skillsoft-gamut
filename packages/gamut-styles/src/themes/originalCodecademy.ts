import * as values from '../tokens/generated/originalCodecademy/values';
import {
  fontFamily,
  fontWeight,
  offsetDepth,
  offsetElevation,
} from '../variables';
import { createBrandTheme } from './createBrandTheme';

/*
 * Original Codecademy: old core rebuilt as a brand of the generated color
 * system (@skillsoft/gamut-brand brands/originalCodecademy.ts). Fonts and weights are old
 * core's, unchanged; elevation and depth are old core's hard offset, drawn in
 * the shadow roles. Lives next to `coreTheme` until the
 * rebuild is signed off.
 */
export const originalCodecademyTheme = createBrandTheme(values, {
  name: 'originalCodecademy',
  fontFamily,
  fontWeight,
  elevation: offsetElevation,
  depth: offsetDepth,
});

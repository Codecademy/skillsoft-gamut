import * as values from '../tokens/generated/gamut/values';
import {
  fontWeightMediumTitle,
  percipioFontFamily,
  softElevation,
} from '../variables';
import { buildTheme } from './buildTheme';

/*
 * The default theme of the generated color system, and the theme gamut is
 * typed against. Its type stands for every theme: they share palette
 * keys and roles (buildTheme.ts).
 */
export const gamutTheme = buildTheme(values, {
  name: 'gamut',
  fontFamily: percipioFontFamily,
  fontWeight: fontWeightMediumTitle,
  elevation: softElevation,
});

export type GamutThemeShape = typeof gamutTheme;

export interface GamutTheme extends GamutThemeShape {}

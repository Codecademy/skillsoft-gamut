import { codecademyThemeInput } from './codecademy';
import { gamutThemeInput } from './gamut';

export {
  codecademyThemeInput,
  gamutThemeInput,
};
export { coreFamilyOverrides } from './codecademy';

/*
 * gamut's own themes, which `@skillsoft/gamut-styles` builds its themes from.
 * Each one is generated on its own; the default is the theme gamut is typed
 * against and the theme `GamutProvider` falls back to.
 */
export const DEFAULT_THEME_INPUT = gamutThemeInput;

export const THEME_INPUTS = [
  gamutThemeInput,
  codecademyThemeInput,
];

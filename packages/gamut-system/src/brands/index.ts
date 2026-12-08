import { codecademyBrand } from './codecademy';
import { gamutBrand } from './gamut';

export {
  codecademyBrand,
  gamutBrand,
};
export { coreFamilyOverrides } from './codecademy';

/*
 * gamut's own brands, which `@skillsoft/gamut-styles` builds its themes from.
 * Each one is generated on its own; the default is the theme gamut is typed
 * against and the brand `GamutProvider` falls back to.
 */
export const DEFAULT_BRAND = gamutBrand;

export const BRANDS = [
  gamutBrand,
  codecademyBrand,
];

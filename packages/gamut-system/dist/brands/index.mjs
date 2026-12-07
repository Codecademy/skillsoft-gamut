import { codecademyBrand, coreFamilyOverrides } from "./codecademy.mjs";
import { adminBrand } from "./admin.mjs";
import { lxStudioBrand } from "./lxStudio.mjs";
import { platformBrand } from "./platform.mjs";
import { gamutBrand } from "./gamut.mjs";
//#region src/brands/index.ts
const DEFAULT_BRAND = gamutBrand;
const BRANDS = [
	gamutBrand,
	codecademyBrand,
	adminBrand,
	platformBrand,
	lxStudioBrand
];
//#endregion
export { BRANDS, DEFAULT_BRAND, adminBrand, codecademyBrand, coreFamilyOverrides, gamutBrand, lxStudioBrand, platformBrand };

//# sourceMappingURL=index.mjs.map
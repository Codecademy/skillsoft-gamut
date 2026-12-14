import { coreFamilyOverrides, originalCodecademyBrand } from "./originalCodecademy.mjs";
import { adminBrand } from "./admin.mjs";
import { lxStudioBrand } from "./lxStudio.mjs";
import { platformBrand } from "./platform.mjs";
import { skillsoftBrand } from "./skillsoft.mjs";
//#region src/brands/index.ts
const DEFAULT_BRAND = skillsoftBrand;
const BRANDS = [
	skillsoftBrand,
	originalCodecademyBrand,
	adminBrand,
	platformBrand,
	lxStudioBrand
];
//#endregion
export { BRANDS, DEFAULT_BRAND, adminBrand, coreFamilyOverrides, lxStudioBrand, originalCodecademyBrand, platformBrand, skillsoftBrand };

//# sourceMappingURL=index.mjs.map
import { DEFAULT_HUES, SLOTS } from "./brand.mjs";
import { GRADES } from "./ramp.mjs";
import { MODES, ROLES, ROLE_TOKENS } from "./roles.mjs";
import { createColorSystem } from "./system.mjs";
import { validate } from "./validate.mjs";
import { TOKEN_MAP, validateMigration } from "./migration.mjs";
import { probeTenant } from "./probe.mjs";
import { BrandCheckError, FILES, generateBrand, staleFiles, writeBrand } from "./generate.mjs";
import { coreFamilyOverrides, originalCodecademyBrand } from "./brands/originalCodecademy.mjs";
import { adminBrand } from "./brands/admin.mjs";
import { lxStudioBrand } from "./brands/lxStudio.mjs";
import { platformBrand } from "./brands/platform.mjs";
import { skillsoftBrand } from "./brands/skillsoft.mjs";
import { BRANDS, DEFAULT_BRAND } from "./brands/index.mjs";
//#region src/index.ts
const defineBrand = (brand) => brand;
//#endregion
export { BRANDS, BrandCheckError, DEFAULT_BRAND, DEFAULT_HUES, FILES, GRADES, MODES, ROLES, ROLE_TOKENS, SLOTS, TOKEN_MAP, adminBrand, coreFamilyOverrides, createColorSystem, defineBrand, generateBrand, lxStudioBrand, originalCodecademyBrand, platformBrand, probeTenant, skillsoftBrand, staleFiles, validate, validateMigration, writeBrand };

//# sourceMappingURL=index.mjs.map
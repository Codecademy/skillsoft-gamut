import { coreFamilyOverrides, originalCodecademyBrand } from "./originalCodecademy.mjs";
//#region src/brands/admin.ts
const adminBrand = {
	...originalCodecademyBrand,
	name: "admin",
	hues: {
		...originalCodecademyBrand.hues,
		primary: "#1557FF"
	},
	overrides: coreFamilyOverrides
};
//#endregion
export { adminBrand };

//# sourceMappingURL=admin.mjs.map
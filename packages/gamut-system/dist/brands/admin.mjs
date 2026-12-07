import { codecademyBrand, coreFamilyOverrides } from "./codecademy.mjs";
//#region src/brands/admin.ts
const adminBrand = {
	...codecademyBrand,
	name: "admin",
	hues: {
		...codecademyBrand.hues,
		primary: "#1557FF"
	},
	overrides: coreFamilyOverrides
};
//#endregion
export { adminBrand };

//# sourceMappingURL=admin.mjs.map
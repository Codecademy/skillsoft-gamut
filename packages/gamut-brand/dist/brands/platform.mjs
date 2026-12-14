import { coreFamilyOverrides, originalCodecademyBrand } from "./originalCodecademy.mjs";
//#region src/brands/platform.ts
const platformBrand = {
	...originalCodecademyBrand,
	name: "platform",
	initialMode: "dark",
	hues: {
		...originalCodecademyBrand.hues,
		"neutral-light": "#F5FCFF"
	},
	overrides: {
		...coreFamilyOverrides,
		palette: {
			...coreFamilyOverrides.palette,
			"neutral-light-100": "#F5FCFF"
		}
	}
};
//#endregion
export { platformBrand };

//# sourceMappingURL=platform.mjs.map
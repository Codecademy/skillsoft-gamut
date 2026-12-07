import { codecademyBrand, coreFamilyOverrides } from "./codecademy.mjs";
//#region src/brands/platform.ts
const platformBrand = {
	...codecademyBrand,
	name: "platform",
	initialMode: "dark",
	hues: {
		...codecademyBrand.hues,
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
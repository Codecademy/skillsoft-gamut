//#region src/brands/codecademy.ts
const coreFamilyOverrides = {
	palette: {
		"accent-300": "#FFD300",
		"accent-400": "#CCA900"
	},
	roles: { dark: {
		"action-primary": {
			slot: "accent",
			grade: 300
		},
		"action-primary-hover": {
			slot: "accent",
			grade: 400
		},
		"action-primary-pressed": {
			slot: "accent",
			grade: 500
		}
	} },
	gradients: { "surface-brand": { accent: "accent-alt" } }
};
const codecademyBrand = {
	name: "codecademy",
	hues: {
		"neutral-light": "#FFF0E5",
		"neutral-dark": "#10162F",
		primary: "#3A10E5",
		accent: "#FFD300",
		danger: "#E91C11",
		warning: "#FF8C00",
		success: "#008A27"
	},
	overrides: {
		...coreFamilyOverrides,
		roles: {
			light: { "shadow-ambient": {
				ref: {
					slot: "neutral-dark",
					grade: 1100
				},
				alpha: 0
			} },
			dark: {
				...coreFamilyOverrides.roles?.dark,
				"shadow-ambient": {
					ref: "black",
					alpha: 0
				}
			}
		}
	}
};
//#endregion
export { codecademyBrand, coreFamilyOverrides };

//# sourceMappingURL=codecademy.mjs.map
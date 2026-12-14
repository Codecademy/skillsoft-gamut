import { clampChroma, converter, formatHex, inGamut, wcagContrast } from "culori";
//#region src/ramp.ts
const toRgb = converter("rgb");
const rgbInGamut = inGamut("rgb");
const GRADES = [
	100,
	200,
	300,
	400,
	500,
	600,
	700,
	800,
	900,
	1e3,
	1100
];
const FIXED_LIGHTNESS = {
	100: .9862,
	200: .9364,
	300: .8497,
	400: .7628,
	500: .6707,
	600: .5835,
	700: .4972,
	800: .4115,
	900: .3346,
	1e3: .2499,
	1100: .1925
};
const CHROMA_CURVE = {
	100: 1,
	200: .4,
	300: .55,
	400: .7,
	500: .88,
	600: 1,
	700: .95,
	800: .9,
	900: .88,
	1e3: .84,
	1100: .8
};
const NEUTRAL_CHROMA_MULTIPLIER = .2;
const SEPARATION_GUARANTEE = {
	nonText: {
		minGap: 500,
		floor: 3
	},
	text: {
		minGap: 600,
		floor: 4.5
	}
};
const floor4 = (x) => Math.floor(x * 1e4) / 1e4;
const oklch = (l, c, h) => ({
	mode: "oklch",
	l,
	c,
	h
});
const oklchToHex = (l, c, h) => formatHex(clampChroma(toRgb(oklch(l, c, h)), "rgb"));
const maxChroma = (l, h) => {
	let lo = 0;
	let hi = .4;
	for (let i = 0; i < 40; i += 1) {
		const mid = (lo + hi) / 2;
		if (rgbInGamut(oklch(l, mid, h))) lo = mid;
		else hi = mid;
	}
	return lo;
};
const rungFor = (h, grade, neutral) => {
	const l = FIXED_LIGHTNESS[grade];
	const pct = CHROMA_CURVE[grade] * (neutral ? NEUTRAL_CHROMA_MULTIPLIER : 1);
	const c = floor4(maxChroma(l, h) * pct);
	return {
		grade,
		l,
		c,
		h,
		hex: oklchToHex(l, c, h)
	};
};
const generateRamp = (hue, neutral) => Object.fromEntries(GRADES.map((grade) => [grade, rungFor(hue, grade, neutral)]));
const contrast = (a, b) => wcagContrast(oklch(a.l, a.c, a.h), oklch(b.l, b.c, b.h));
//#endregion
export { CHROMA_CURVE, FIXED_LIGHTNESS, GRADES, NEUTRAL_CHROMA_MULTIPLIER, SEPARATION_GUARANTEE, contrast, generateRamp, maxChroma, oklchToHex, rungFor };

//# sourceMappingURL=ramp.mjs.map
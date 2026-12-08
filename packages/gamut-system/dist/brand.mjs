import { converter, formatHex } from "culori";
//#region src/brand.ts
const SLOTS = [
	"neutral-light",
	"neutral-dark",
	"primary",
	"accent",
	"accent-alt",
	"danger",
	"warning",
	"success"
];
const NEUTRAL_SLOTS = ["neutral-light", "neutral-dark"];
const STATUS_SLOTS = [
	"success",
	"warning",
	"danger"
];
const ACCENT_SLOTS = ["accent", "accent-alt"];
const COOL_NEUTRAL_OFFSET = 8.3;
const DEFAULT_HUES = {
	"neutral-light": 93.7,
	"neutral-dark": 270.7,
	primary: 262.4,
	accent: 357.3,
	"accent-alt": 287.1,
	danger: 17.3,
	warning: 88,
	success: 200
};
const toOklch = converter("oklch");
const wrap = (deg) => Number(((deg % 360 + 360) % 360).toFixed(1));
const hueOf = (input) => {
	if (typeof input === "number") return wrap(input);
	const color = toOklch(input);
	if (color?.h === void 0) throw new Error(`"${input}" has no hue — supply a chromatic color`);
	return wrap(color.h);
};
const tierOf = (supplied) => {
	if (SLOTS.every((s) => supplied.has(s))) return 4;
	if (STATUS_SLOTS.every((s) => supplied.has(s))) return 3;
	if (NEUTRAL_SLOTS.every((s) => supplied.has(s))) return 2;
	return 1;
};
const resolveBrand = (input) => {
	const supplied = new Set(Object.keys(input.hues));
	const hues = {};
	const derived = {};
	for (const slot of supplied) hues[slot] = hueOf(input.hues[slot]);
	if (!supplied.has("neutral-dark")) {
		hues["neutral-dark"] = supplied.has("neutral-light") ? wrap(hues["neutral-light"] - 180) : wrap(hues.primary + COOL_NEUTRAL_OFFSET);
		derived["neutral-dark"] = supplied.has("neutral-light") ? "opposite neutral-light" : `primary + ${COOL_NEUTRAL_OFFSET}°`;
	}
	if (!supplied.has("neutral-light")) {
		hues["neutral-light"] = wrap(hues["neutral-dark"] + 180);
		derived["neutral-light"] = "opposite neutral-dark";
	}
	for (const slot of [...STATUS_SLOTS, ...ACCENT_SLOTS]) {
		if (supplied.has(slot)) continue;
		hues[slot] = DEFAULT_HUES[slot];
		derived[slot] = "held at the gamut default";
	}
	return {
		name: input.name,
		initialMode: input.initialMode ?? "light",
		hues,
		derived,
		tier: tierOf(supplied)
	};
};
const sourceHexes = (input) => Object.fromEntries(Object.entries(input.hues).filter(([, v]) => typeof v === "string").map(([slot, v]) => [slot, formatHex(v)]));
//#endregion
export { ACCENT_SLOTS, COOL_NEUTRAL_OFFSET, DEFAULT_HUES, NEUTRAL_SLOTS, SLOTS, STATUS_SLOTS, hueOf, resolveBrand, sourceHexes };

//# sourceMappingURL=brand.mjs.map
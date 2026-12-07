import { SLOTS } from "./brand.mjs";
import { GRADES, SEPARATION_GUARANTEE, contrast } from "./ramp.mjs";
import { MODES, ROLES, STATE_ALPHA } from "./roles.mjs";
import { contentModeFor } from "./contentModes.mjs";
import { converter, differenceCiede2000, wcagContrast } from "culori";
//#region src/validate.ts
const toRgb = converter("rgb");
const deltaE = differenceCiede2000();
const asCulori = (c) => ({
	mode: "oklch",
	l: c.l,
	c: c.c,
	h: c.h
});
const composite = (top, alpha, base) => {
	const t = toRgb(asCulori(top));
	const b = "mode" in base ? toRgb(base) : toRgb(asCulori(base));
	const mix = (x, y) => alpha * x + (1 - alpha) * y;
	return {
		mode: "rgb",
		r: mix(t.r, b.r),
		g: mix(t.g, b.g),
		b: mix(t.b, b.b)
	};
};
var Tracker = class {
	worst = Infinity;
	at = "";
	see(value, at) {
		if (value < this.worst) {
			this.worst = value;
			this.at = at;
		}
	}
};
const gradeSeparation = (system) => ["nonText", "text"].map((kind) => {
	const { minGap, floor } = SEPARATION_GUARANTEE[kind];
	const t = new Tracker();
	for (const a of SLOTS) for (const b of SLOTS) for (const g1 of GRADES) for (const g2 of GRADES) {
		if (g2 - g1 < minGap) continue;
		t.see(contrast(system.ramps[a][g1], system.ramps[b][g2]), `${a}-${g1} / ${b}-${g2}`);
	}
	return {
		name: `grade separation (${minGap} apart, ${kind})`,
		pass: t.worst >= floor,
		worst: t.worst,
		floor,
		at: t.at
	};
});
const roleFloors = (system) => ROLES.filter((r) => r.floor !== void 0).map((role) => {
	const t = new Tracker();
	for (const mode of MODES) for (const other of role.against ?? []) t.see(contrast(system.roles[mode][role.token], system.roles[mode][other]), `${mode}: ${other}`);
	return {
		name: `${role.token} ≥ ${role.floor}:1`,
		pass: t.worst >= role.floor,
		worst: t.worst,
		floor: role.floor,
		at: t.at
	};
});
const ELEVATION = [
	"surface-sunken",
	"surface-default",
	"surface-raised"
];
const VEIL_STACKS = [
	["hover", ["state-hover"]],
	["pressed", ["state-pressed"]],
	["selected", ["state-selected"]],
	["selected+hover", ["state-selected", "state-hover"]],
	["selected+pressed", ["state-selected", "state-pressed"]]
];
const isCarvedOut = (token, stack) => token === "border-default" && stack.includes("state-selected");
const veilFloors = (system) => {
	const asserted = new Tracker();
	const carvedOut = new Tracker();
	for (const role of ROLES) {
		if (role.floor === void 0 || role.group === "viz") continue;
		const surfaces = (role.against ?? []).filter((s) => ELEVATION.includes(s));
		for (const mode of MODES) for (const surface of surfaces) for (const [label, stack] of VEIL_STACKS) {
			const fill = stack.reduce((acc, token) => composite(system.roles[mode][token], system.roles[mode][token].alpha, acc), asCulori(system.roles[mode][surface]));
			const margin = wcagContrast(asCulori(system.roles[mode][role.token]), fill) - role.floor;
			const where = `${mode}: ${role.token} on ${surface} + ${label}`;
			(isCarvedOut(role.token, stack) ? carvedOut : asserted).see(margin, where);
		}
	}
	return [{
		name: "every floor holds on every state veil (margin over floor)",
		pass: asserted.worst >= 0,
		worst: asserted.worst,
		floor: 0,
		at: asserted.at
	}, {
		name: "carve-out: border-default on selected stacks (margin, reported)",
		pass: true,
		reported: true,
		worst: carvedOut.worst,
		floor: 0,
		at: carvedOut.at
	}];
};
const hoverPressedStep = (system) => {
	const t = new Tracker();
	for (const mode of MODES) for (const surface of ELEVATION) {
		const base = asCulori(system.roles[mode][surface]);
		const at = (token) => composite(system.roles[mode][token], system.roles[mode][token].alpha ?? STATE_ALPHA[token], base);
		t.see(deltaE(at("state-hover"), at("state-pressed")), `${mode}: ${surface}`);
	}
	return {
		name: `hover → pressed ≥ 1 ΔE2000`,
		pass: t.worst >= 1,
		worst: t.worst,
		floor: 1,
		at: t.at
	};
};
const CONTENT_TEXT = ["text-default", "text-subtle"];
const surfaceContent = (system) => {
	const surfaces = new Tracker();
	for (const role of ROLES) {
		if (role.group !== "surface") continue;
		for (const mode of MODES) {
			const surface = system.roles[mode][role.token];
			const content = contentModeFor(system, surface);
			for (const text of CONTENT_TEXT) surfaces.see(contrast(system.roles[content][text], surface), `${mode}: ${text} (${content}) on ${role.token}`);
		}
	}
	const palette = new Tracker();
	let belowFloor = 0;
	for (const [key, color] of Object.entries(system.palette)) {
		const content = contentModeFor(system, color);
		const measured = contrast(system.roles[content]["text-default"], color);
		if (measured < 4.5) belowFloor += 1;
		palette.see(measured, `text-default (${content}) on ${key}`);
	}
	return [{
		name: "text on every surface role, in its content mode ≥ 4.5:1",
		pass: surfaces.worst >= 4.5,
		worst: surfaces.worst,
		floor: 4.5,
		at: surfaces.at
	}, {
		name: `text-default on raw palette colors (reported; ${belowFloor} below 4.5:1)`,
		pass: true,
		reported: true,
		worst: palette.worst,
		floor: 4.5,
		at: palette.at
	}];
};
const validate = (system) => [
	...gradeSeparation(system),
	...roleFloors(system),
	...veilFloors(system),
	hoverPressedStep(system),
	...surfaceContent(system)
];
//#endregion
export { composite, validate };

//# sourceMappingURL=validate.mjs.map
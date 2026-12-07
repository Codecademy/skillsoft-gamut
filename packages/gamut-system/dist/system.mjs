import { NEUTRAL_SLOTS, SLOTS, resolveBrand, sourceHexes } from "./brand.mjs";
import { GRADES, generateRamp, oklchToHex } from "./ramp.mjs";
import { MODES, ROLES } from "./roles.mjs";
import { converter, differenceCiede2000, formatHex } from "culori";
//#region src/system.ts
const deltaE2000 = differenceCiede2000();
const toOklch = converter("oklch");
const BOUNDARY = {
	white: {
		l: 1,
		c: 0,
		h: 0,
		hex: "#ffffff"
	},
	black: {
		l: 0,
		c: 0,
		h: 0,
		hex: "#000000"
	}
};
const paletteKey = (ref) => typeof ref === "string" ? ref : `palette-${ref.slot}-${ref.grade}`;
const valueKey = ({ ref, alpha }) => alpha === void 0 ? paletteKey(ref) : `${paletteKey(ref)}-a${Math.round(alpha * 100)}`;
const roleValueFor = (overrides, role, mode) => {
	const o = (overrides?.roles?.[mode])?.[role.token];
	if (!o) return role[mode];
	return typeof o === "object" && "alpha" in o ? {
		ref: o.ref,
		alpha: o.alpha
	} : {
		...role[mode],
		ref: o
	};
};
const createColorSystem = (input) => {
	const brand = resolveBrand(input);
	const ramps = Object.fromEntries(SLOTS.map((slot) => [slot, generateRamp(brand.hues[slot], NEUTRAL_SLOTS.includes(slot))]));
	const paletteOverrides = Object.entries(input.overrides?.palette ?? {});
	for (const [key, value] of paletteOverrides) {
		const [, slot, g] = /^(.+)-(\d+)$/.exec(key);
		const grade = Number(g);
		if (!SLOTS.includes(slot) || !GRADES.includes(grade)) throw new Error(`${brand.name}: no palette rung ${key}`);
		const hex = formatHex(value);
		const exact = toOklch(hex);
		const rung = {
			grade,
			l: Number(exact.l.toFixed(4)),
			c: Number(exact.c.toFixed(4)),
			h: Number((exact.h ?? brand.hues[slot]).toFixed(2)),
			hex
		};
		if (oklchToHex(rung.l, rung.c, rung.h) !== hex) throw new Error(`${brand.name}: ${key} ${hex} doesn't survive 4-dp OKLCH`);
		ramps[slot][grade] = rung;
	}
	if (input.overrides) brand.overrides = {
		...input.overrides,
		palette: Object.fromEntries(paletteOverrides.map(([k, v]) => [k, formatHex(v)]))
	};
	const sources = Object.entries(sourceHexes(input));
	if (sources.length) brand.sources = Object.fromEntries(sources.map(([slot, hex]) => {
		const [nearest, deltaE] = GRADES.map((g) => [g, deltaE2000(hex, ramps[slot][g].hex)]).reduce((a, b) => b[1] < a[1] ? b : a);
		return [slot, {
			hex,
			nearest,
			deltaE: Number(deltaE.toFixed(2))
		}];
	}));
	const palette = { ...BOUNDARY };
	for (const slot of SLOTS) for (const grade of GRADES) {
		const { l, c, h, hex } = ramps[slot][grade];
		palette[paletteKey({
			slot,
			grade
		})] = {
			l,
			c,
			h,
			hex
		};
	}
	const resolve = (value) => {
		const base = palette[paletteKey(value.ref)];
		return value.alpha === void 0 ? {
			...base,
			key: valueKey(value),
			ref: value.ref
		} : {
			...base,
			alpha: value.alpha,
			key: valueKey(value),
			ref: value.ref
		};
	};
	const roleOverrides = input.overrides?.roles ?? {};
	for (const [mode, tokens] of Object.entries(roleOverrides)) for (const token of Object.keys(tokens ?? {})) if (!ROLES.some((r) => r.token === token)) throw new Error(`${brand.name}: no role ${token} to override (${mode})`);
	const roles = Object.fromEntries(MODES.map((mode) => [mode, Object.fromEntries(ROLES.map((r) => [r.token, resolve(roleValueFor(input.overrides, r, mode))]))]));
	const gradientOverrides = input.overrides?.gradients ?? {};
	for (const [token, slots] of Object.entries(gradientOverrides)) {
		if (!ROLES.some((r) => r.token === token && r.gradient)) throw new Error(`${brand.name}: no gradient role ${token} to override`);
		for (const [from, to] of Object.entries(slots ?? {})) if (!SLOTS.includes(from) || !SLOTS.includes(to)) throw new Error(`${brand.name}: ${token} moves ${from} to ${to}`);
	}
	return {
		brand,
		ramps,
		palette,
		roles,
		gradients: Object.fromEntries(MODES.map((mode) => [mode, Object.fromEntries(ROLES.filter((r) => r.gradient).map((r) => {
			const slots = gradientOverrides[r.token] ?? {};
			const circles = r.gradient[mode].circles.map((c) => {
				const to = typeof c.ref === "string" ? void 0 : slots[c.ref.slot];
				return to && typeof c.ref !== "string" ? {
					...c,
					ref: {
						...c.ref,
						slot: to
					}
				} : c;
			});
			return [r.token, { circles }];
		}))]))
	};
};
//#endregion
export { BOUNDARY, createColorSystem, paletteKey, roleValueFor, valueKey };

//# sourceMappingURL=system.mjs.map
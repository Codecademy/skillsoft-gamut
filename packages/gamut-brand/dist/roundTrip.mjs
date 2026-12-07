import { SLOTS } from "./brand.mjs";
import { GRADES } from "./ramp.mjs";
import { MODES, ROLES } from "./roles.mjs";
//#region src/roundTrip.ts
const refFromKey = (key) => {
	const palette = key.match(/^palette-(.+)-(\d+)(?:-a(\d+))?$/);
	if (palette) return {
		ref: {
			slot: palette[1],
			grade: Number(palette[2])
		},
		alpha: palette[3] === void 0 ? void 0 : Number(palette[3]) / 100
	};
	const boundary = key.match(/^(white|black)(?:-a(\d+))?$/);
	if (!boundary) throw new Error(`Not a color key: ${key}`);
	return {
		ref: boundary[1],
		alpha: boundary[2] === void 0 ? void 0 : Number(boundary[2]) / 100
	};
};
const stripComments = (text) => {
	let out = "";
	let rest = text;
	for (let open = rest.indexOf("/*"); open !== -1; open = rest.indexOf("/*")) {
		const close = rest.indexOf("*/", open + 2);
		out += rest.slice(0, open);
		rest = close === -1 ? "" : rest.slice(close + 2);
	}
	return out + rest;
};
const declarations = (body) => {
	const out = {};
	for (const decl of body.split(";")) {
		const colon = decl.indexOf(":");
		if (colon === -1) continue;
		const name = decl.slice(0, colon).trim().split(/\s+/).pop();
		if (name.startsWith("--")) out[name] = decl.slice(colon + 1).trim();
	}
	return out;
};
const parseTokensCss = (css, source) => {
	const blocks = stripComments(css).split("}").flatMap((chunk) => {
		const open = chunk.lastIndexOf("{");
		if (open === -1) return [];
		return [{
			selectors: chunk.slice(0, open).split(/[;\n{]/).pop().trim().split(/,\s*/),
			decls: declarations(chunk.slice(open + 1))
		}];
	});
	const block = (selector) => {
		const found = blocks.find((b) => b.selectors.includes(selector));
		if (!found) throw new Error(`tokens.css has no ${selector} block`);
		return found.decls;
	};
	const palette = block(`[data-brand="${source.brand.name}"]`);
	const oklch = (value) => {
		const m = value.match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/);
		if (!m) throw new Error(`not an oklch() value: ${value}`);
		return {
			l: Number(m[1]),
			c: Number(m[2]),
			h: Number(m[3]),
			alpha: m[4] === void 0 ? void 0 : Number(m[4])
		};
	};
	const ramps = Object.fromEntries(SLOTS.map((slot) => [slot, Object.fromEntries(GRADES.map((grade) => {
		const p = oklch(palette[`--color-palette-${slot}-${grade}`]);
		return [grade, {
			grade,
			l: p.l,
			c: p.c,
			h: p.h,
			hex: ""
		}];
	}))]));
	const roles = Object.fromEntries(MODES.map((mode) => {
		const decls = block(`[data-color-mode="${mode}"]`);
		return [mode, Object.fromEntries(ROLES.map((r) => {
			const ref = decls[`--color-${r.token}`]?.match(/^var\((--[\w-]+)\)$/);
			if (!ref) throw new Error(`${r.token} (${mode}) is not a var()`);
			const key = ref[1].replace(/^--color-/, "");
			const value = {
				...oklch(palette[ref[1]]),
				hex: "",
				key,
				...refFromKey(key)
			};
			return [r.token, value];
		}))];
	}));
	return {
		...source,
		ramps,
		roles
	};
};
const roundTripMisses = (parsed, source) => {
	const misses = [];
	for (const mode of MODES) for (const r of ROLES) {
		const a = parsed.roles[mode][r.token];
		const b = source.roles[mode][r.token];
		if (!(a.key === b.key && a.l === b.l && a.c === b.c && a.h === b.h && a.alpha === b.alpha)) misses.push(`${r.token} (${mode})`);
	}
	return misses;
};
//#endregion
export { parseTokensCss, roundTripMisses };

//# sourceMappingURL=roundTrip.mjs.map
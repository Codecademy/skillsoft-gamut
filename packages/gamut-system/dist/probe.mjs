import { createColorSystem } from "./system.mjs";
import { validate } from "./validate.mjs";
import { validateMigration } from "./migration.mjs";
import { differenceCiede2000, filterDeficiencyDeuter, filterDeficiencyProt, filterDeficiencyTrit } from "culori";
//#region src/probe.ts
const STATUS_FLOOR = 2.3;
const VISION = [
	["normal", (c) => c],
	["protanopia", filterDeficiencyProt(1)],
	["deuteranopia", filterDeficiencyDeuter(1)],
	["tritanopia", filterDeficiencyTrit(1)]
];
const deltaE = differenceCiede2000();
const statusTrioSeparation = (input, grade = 200) => {
	const { ramps } = createColorSystem(input);
	const trio = [
		"success",
		"warning",
		"danger"
	].map((slot) => ({
		slot,
		color: {
			mode: "oklch",
			...ramps[slot][grade]
		}
	}));
	let min = Infinity;
	let at = "";
	for (let i = 0; i < trio.length; i += 1) for (let j = i + 1; j < trio.length; j += 1) for (const [vision, sim] of VISION) {
		const d = deltaE(sim(trio[i].color), sim(trio[j].color));
		if (d < min) {
			min = d;
			at = `${trio[i].slot}/${trio[j].slot}, ${vision}`;
		}
	}
	return {
		min,
		at
	};
};
const probeTenant = (input) => {
	const system = createColorSystem(input);
	const failed = [...validate(system), ...validateMigration(system)].filter((c) => !c.pass);
	const status = statusTrioSeparation(input);
	return {
		brand: input.name,
		tier: system.brand.tier,
		derived: Object.keys(system.brand.derived),
		contrastHolds: failed.length === 0,
		failedChecks: failed.map((c) => c.name),
		statusSeparation: status.min,
		statusWorst: status.at,
		statusPasses: status.min >= STATUS_FLOOR
	};
};
//#endregion
export { STATUS_FLOOR, probeTenant, statusTrioSeparation };

//# sourceMappingURL=probe.mjs.map
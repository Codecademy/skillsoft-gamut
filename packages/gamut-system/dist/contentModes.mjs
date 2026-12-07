import { contrast } from "./ramp.mjs";
import { MODES } from "./roles.mjs";
//#region src/contentModes.ts
const contentModeFor = (system, color) => MODES.reduce((best, mode) => contrast(system.roles[mode]["text-default"], color) > contrast(system.roles[best]["text-default"], color) ? mode : best);
const contentModes = (system) => Object.fromEntries(Object.entries(system.palette).map(([key, color]) => [key, contentModeFor(system, color)]));
//#endregion
export { contentModeFor, contentModes };

//# sourceMappingURL=contentModes.mjs.map
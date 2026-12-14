import type { Mode } from './roles';
import type { Color, ColorSystem } from './system';
export declare const contentModeFor: (system: ColorSystem, color: Color) => Mode;
export declare const contentModes: (system: ColorSystem) => Record<string, Mode>;

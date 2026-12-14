import type { Color as CuloriColor } from 'culori';
import type { Color, ColorSystem } from './system';
export interface Check {
    name: string;
    pass: boolean;
    reported?: boolean;
    worst: number;
    floor: number;
    at: string;
}
export declare const composite: (top: Color, alpha: number, base: Color | CuloriColor) => CuloriColor;
export declare const STATE_STEP_FLOOR = 1;
export declare const validate: (system: ColorSystem) => Check[];

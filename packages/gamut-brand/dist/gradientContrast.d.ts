import type { ColorSystem } from './system';
export declare const SAMPLE_WIDTHS: number[];
export interface GradientContrast {
    ratio: number;
    width: number;
    x: number;
    y: number;
}
export declare const worstGradientContrast: (system: ColorSystem, mode: keyof ColorSystem["roles"], token: string, inkHex: string) => GradientContrast;

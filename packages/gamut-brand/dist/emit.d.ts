import type { Gradient, Mode } from './roles';
import type { Color, ColorSystem } from './system';
export declare const EXTENSION = "com.skillsoft.gamut";
type DtcgColor = {
    colorSpace: 'oklch';
    components: [number, number, number];
    alpha: number;
    hex: string;
};
type DtcgToken = {
    $type: 'color';
    $value: DtcgColor | string;
    $description?: string;
    $extensions?: Record<string, unknown>;
};
export type DtcgGroup = {
    [key: string]: DtcgToken | DtcgGroup | string;
};
export declare const oklchCss: ({ l, c, h }: Color, alpha?: number) => string;
export declare const srgbCss: ({ hex }: Color, alpha?: number) => string;
export declare const gradientCss: (system: ColorSystem, gradient: Gradient) => string;
export declare const gradientCssVars: (gradient: Gradient) => string;
export declare const toDtcgPalette: (system: ColorSystem) => DtcgGroup;
export declare const toDtcgMode: (system: ColorSystem, mode: Mode) => DtcgGroup;
export declare const toTsModule: (system: ColorSystem, tokensCss: string) => string;
export {};

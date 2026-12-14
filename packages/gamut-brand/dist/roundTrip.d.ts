import type { ColorSystem } from './system';
export declare const parseTokensCss: (css: string, source: ColorSystem) => ColorSystem;
export declare const roundTripMisses: (parsed: ColorSystem, source: ColorSystem) => string[];

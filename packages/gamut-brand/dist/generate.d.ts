import type { BrandInput } from './brand';
import type { ColorSystem } from './system';
import type { Check } from './validate';
export declare const LAYERS: string[];
export declare class BrandCheckError extends Error {
    readonly brand: string;
    readonly failed: Check[];
    constructor(brand: string, failed: Check[]);
}
export interface GeneratedBrand {
    system: ColorSystem;
    files: Record<string, string>;
}
export declare const FILES: readonly ["values.ts", "tokens.css", "palette.tokens.json", "light.tokens.json", "dark.tokens.json"];
export declare const generateBrand: (input: BrandInput) => Promise<GeneratedBrand>;
export declare const writeBrand: (input: BrandInput, dir: string) => Promise<string[]>;
export declare const staleFiles: (input: BrandInput, dir: string) => Promise<string[]>;

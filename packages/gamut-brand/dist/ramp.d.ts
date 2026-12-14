export declare const GRADES: readonly [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100];
export type Grade = (typeof GRADES)[number];
export declare const MIRROR: Record<Grade, Grade>;
export declare const FIXED_LIGHTNESS: Record<Grade, number>;
export declare const CHROMA_CURVE: Record<Grade, number>;
export declare const NEUTRAL_CHROMA_MULTIPLIER = 0.2;
export declare const SEPARATION_GUARANTEE: {
    readonly nonText: {
        readonly minGap: 500;
        readonly floor: 3;
    };
    readonly text: {
        readonly minGap: 600;
        readonly floor: 4.5;
    };
};
export interface Rung {
    grade: Grade;
    l: number;
    c: number;
    h: number;
    hex: string;
}
export type Ramp = Record<Grade, Rung>;
export declare const oklchToHex: (l: number, c: number, h: number) => string;
export declare const maxChroma: (l: number, h: number) => number;
export declare const rungFor: (h: number, grade: Grade, neutral: boolean) => Rung;
export declare const generateRamp: (hue: number, neutral: boolean) => Ramp;
export declare const contrast: (a: Pick<Rung, "l" | "c" | "h">, b: Pick<Rung, "l" | "c" | "h">) => number;

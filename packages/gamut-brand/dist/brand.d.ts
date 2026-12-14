import type { Grade } from './ramp';
import type { Mode, Ref, RoleToken } from './roles';
export declare const SLOTS: readonly ["neutral-light", "neutral-dark", "primary", "accent", "accent-alt", "danger", "warning", "success"];
export type Slot = (typeof SLOTS)[number];
export declare const NEUTRAL_SLOTS: readonly Slot[];
export declare const STATUS_SLOTS: readonly Slot[];
export declare const ACCENT_SLOTS: readonly Slot[];
export type HueInput = number | string;
export type RoleOverride = Ref | {
    ref: Ref;
    alpha: number;
};
export interface BrandOverrides {
    palette?: Partial<Record<`${Slot}-${Grade}`, string>>;
    roles?: Partial<Record<Mode, Partial<Record<RoleToken, RoleOverride>>>>;
    gradients?: Partial<Record<RoleToken, Partial<Record<Slot, Slot>>>>;
}
export interface BrandInput {
    name: string;
    hues: {
        primary: HueInput;
    } & Partial<Record<Slot, HueInput>>;
    overrides?: BrandOverrides;
    initialMode?: Mode;
}
export type Tier = 1 | 2 | 3 | 4;
export interface SourceDistance {
    hex: string;
    nearest: Grade;
    deltaE: number;
}
export interface ResolvedBrand {
    name: string;
    initialMode: Mode;
    hues: Record<Slot, number>;
    derived: Partial<Record<Slot, string>>;
    tier: Tier;
    sources?: Partial<Record<Slot, SourceDistance>>;
    overrides?: BrandOverrides;
}
export declare const COOL_NEUTRAL_OFFSET = 8.3;
export declare const WARM_NEUTRAL_OFFSET = 180;
export declare const DEFAULT_HUES: Record<Slot, number>;
export declare const hueOf: (input: HueInput) => number;
export declare const resolveBrand: (input: BrandInput) => ResolvedBrand;
export declare const sourceHexes: (input: BrandInput) => Partial<Record<Slot, string>>;

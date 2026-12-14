import type { BrandInput, BrandOverrides, ResolvedBrand, Slot } from './brand';
import type { Ramp } from './ramp';
import type { Gradient, Mode, Ref, Role, RoleValue } from './roles';
export interface Color {
    l: number;
    c: number;
    h: number;
    alpha?: number;
    hex: string;
}
export interface ResolvedValue extends Color {
    key: string;
    ref: Ref;
}
export interface ColorSystem {
    brand: ResolvedBrand;
    ramps: Record<Slot, Ramp>;
    palette: Record<string, Color>;
    roles: Record<Mode, Record<string, ResolvedValue>>;
    gradients: Record<Mode, Record<string, Gradient>>;
}
export declare const BOUNDARY: Record<'white' | 'black', Color>;
export declare const paletteKey: (ref: Ref) => string;
export declare const valueKey: ({ ref, alpha }: RoleValue) => string;
export declare const roleValueFor: (overrides: BrandOverrides | undefined, role: Role, mode: Mode) => RoleValue;
export declare const createColorSystem: (input: BrandInput) => ColorSystem;

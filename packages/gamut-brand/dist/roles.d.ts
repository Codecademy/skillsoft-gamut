import type { Slot } from './brand';
import type { Grade } from './ramp';
export type Mode = 'light' | 'dark';
export declare const MODES: readonly Mode[];
export type Boundary = 'white' | 'black';
export type Ref = {
    slot: Slot;
    grade: Grade;
} | Boundary;
export interface RoleValue {
    ref: Ref;
    alpha?: number;
}
export interface GradientCircle {
    ref: Ref;
    radius: number;
    at: string;
}
export interface Gradient {
    circles: GradientCircle[];
}
export type RoleGroup = 'surface' | 'text' | 'border' | 'action' | 'state' | 'viz' | 'shadow';
export interface Role {
    token: string;
    group: RoleGroup;
    light: RoleValue;
    dark: RoleValue;
    usage: string;
    floor?: number;
    against?: string[];
    gradient?: Record<Mode, Gradient>;
}
export declare const STATE_ALPHA: {
    readonly 'state-hover': 0.06;
    readonly 'state-pressed': 0.09;
    readonly 'state-selected': 0.08;
};
export declare const SHADOW_ALPHA: {
    readonly 'shadow-key': {
        readonly light: 0.16;
        readonly dark: 0.32;
    };
    readonly 'shadow-ambient': {
        readonly light: 0.12;
        readonly dark: 0.24;
    };
    readonly 'shadow-scrim': {
        readonly light: 0.6;
        readonly dark: 0.6;
    };
};
export declare const FALLOFF: [number, number][];
export declare const ROLES: Role[];
export declare const ROLE_TOKENS: readonly ["surface-sunken", "surface-default", "surface-raised", "surface-success", "surface-warning", "surface-error", "surface-brand", "surface-brand-subtle", "text-default", "text-subtle", "text-inverse", "text-success", "text-warning", "text-error", "border-strong", "border-default", "border-subtle", "action-primary", "action-primary-hover", "action-primary-pressed", "action-danger", "action-danger-hover", "action-danger-pressed", "action-neutral", "action-neutral-hover", "action-neutral-pressed", "action-disabled", "state-hover", "state-pressed", "state-selected", "viz-1", "viz-2", "viz-3", "viz-4", "viz-5", "viz-6", "viz-7", "viz-8", "viz-seq-1", "viz-seq-2", "viz-seq-3", "viz-seq-4", "shadow-key", "shadow-ambient", "shadow-scrim"];
export type RoleToken = (typeof ROLE_TOKENS)[number];
export declare const roleFor: (token: string) => Role | undefined;

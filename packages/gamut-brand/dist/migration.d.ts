import type { Color as CuloriColor } from 'culori';
import type { Mode } from './roles';
import type { ColorSystem } from './system';
import type { Check } from './validate';
export declare const LEGACY_TOKENS: readonly ["text", "text-accent", "text-disabled", "text-secondary", "feedback-error", "feedback-success", "feedback-warning", "background", "background-contrast", "background-current", "background-primary", "background-selected", "background-disabled", "background-hover", "background-success", "background-warning", "background-error", "shadow-primary", "shadow-secondary", "primary", "primary-hover", "primary-inverse", "secondary", "secondary-hover", "danger", "danger-hover", "interface", "interface-hover", "border-primary", "border-secondary", "border-tertiary", "border-disabled"];
export type LegacyToken = (typeof LEGACY_TOKENS)[number];
export type MapKind = 'rename' | 'merge' | 'split' | 'retire' | 'pending';
export declare const MAP_KIND_LABEL: Record<MapKind, string>;
export interface TokenMapping {
    legacy: LegacyToken;
    kind: MapKind;
    to: string[];
    rule: string;
    open?: string;
}
export declare const TOKEN_GROUPS: {
    id: string;
    label: string;
    prefix: RegExp;
}[];
export declare const TOKEN_MAP: TokenMapping[];
export declare const NEW_ROLES: import("./roles").Role[];
export declare const mappingFor: (legacy: string) => TokenMapping | undefined;
export declare const SURFACE_RULES: {
    role: string;
    when: string;
    examples: string;
}[];
export declare const NESTING_RULE = "There is no level above `surface-raised`. A panel inside a card stays `surface-raised` and takes a `border-subtle` hairline; a recessed area inside a card is `surface-sunken`. Overlays (menus, popovers, dialogs) are `surface-raised` wherever they open, and a dialog adds `shadow-scrim` behind it.";
export interface ComponentSlot {
    slot: string;
    kind: 'fill' | 'text' | 'icon' | 'border' | 'veil';
    legacy: string;
    role: string;
    note?: string;
    knockout?: boolean;
}
export declare const INHERIT = "inherit";
export interface ComponentVariant {
    name: string;
    legacyName?: string;
    slots: ComponentSlot[];
    on?: string;
}
export type MappingStatus = 'mapped' | 'open';
export interface ComponentMapping {
    id: string;
    name: string;
    summary: string;
    variants: ComponentVariant[];
    shared?: ComponentSlot[];
    open?: string[];
}
export declare const COMPONENTS: ComponentMapping[];
export declare const statusFor: (c: ComponentMapping) => MappingStatus;
export declare const roleColor: (system: ColorSystem, token: string, mode: Mode) => CuloriColor | undefined;
export interface SlotCheck {
    component: string;
    variant: string;
    slot: string;
    fg: string;
    bg: string;
    mode: Mode;
    ratio: number;
    floor: number;
}
export declare const componentChecks: (system: ColorSystem, c: ComponentMapping) => SlotCheck[];
export declare const isExempt: (check: SlotCheck) => boolean;
export declare const validateMigration: (system: ColorSystem) => Check[];

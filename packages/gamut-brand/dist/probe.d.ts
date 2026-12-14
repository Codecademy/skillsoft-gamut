import type { BrandInput, Tier } from './brand';
import type { Grade } from './ramp';
export declare const STATUS_FLOOR = 2.3;
export interface TenantProbe {
    brand: string;
    tier: Tier;
    derived: string[];
    contrastHolds: boolean;
    failedChecks: string[];
    statusSeparation: number;
    statusWorst: string;
    statusPasses: boolean;
}
export declare const statusTrioSeparation: (input: BrandInput, grade?: Grade) => {
    min: number;
    at: string;
};
export declare const probeTenant: (input: BrandInput) => TenantProbe;

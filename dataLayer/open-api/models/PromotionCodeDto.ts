/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PromotionSectionDto } from './PromotionSectionDto';
export type PromotionCodeDto = {
    Id: number;
    Code: string;
    KindId: number;
    Value: number;
    AppliesToId: number;
    StartDate: string;
    EndDate: string;
    MaxUses?: number;
    OncePerAccount: boolean;
    IsActive: boolean;
    Note?: string;
    Sections: Array<PromotionSectionDto>;
    Uses: number;
    IsLocked: boolean;
    StateId: number;
    Version: string;
};


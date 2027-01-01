/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuickOrderTierDto } from './QuickOrderTierDto';
export type QuickOrderProductDto = {
    Id: number;
    Sku: string;
    Name: string;
    Description?: string;
    CategoryId: number;
    Unit: string;
    Price: number;
    IsRecurring: boolean;
    RequiredProductId?: number;
    Tiers: Array<QuickOrderTierDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProductTierDto } from './ProductTierDto';
export type ProductDto = {
    Id: number;
    Sku: string;
    Name: string;
    Description?: string;
    CategoryId: number;
    Price: number;
    PriceNotSet: boolean;
    Unit: string;
    IsActive: boolean;
    ServiceLevelId: number;
    MaxLicenses: number;
    VendorCompanyId?: number;
    VendorName?: string;
    VendorContact?: string;
    VendorPhone?: string;
    Tiers: Array<ProductTierDto>;
    Version: string;
    OnHand?: number;
};


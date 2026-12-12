/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProductTierDto } from './ProductTierDto';
export type ProductPutDto = {
    Version?: string;
    Sku?: string;
    Name?: string;
    Description?: string;
    CategoryId?: number;
    Price?: number;
    Unit?: string;
    IsActive?: boolean;
    ServiceLevelId?: number;
    MaxLicenses?: number;
    VendorCompanyId?: number;
    VendorContact?: string;
    VendorPhone?: string;
    Tiers?: Array<ProductTierDto>;
};


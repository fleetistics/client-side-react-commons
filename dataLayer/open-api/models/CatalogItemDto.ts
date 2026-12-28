/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CatalogVolumePriceDto } from './CatalogVolumePriceDto';
import type { ProductTierDto } from './ProductTierDto';
export type CatalogItemDto = {
    Id: number;
    Sku: string;
    Name: string;
    Description?: string;
    CategoryId: number;
    Unit: string;
    Price: number;
    PriceNotSet: boolean;
    IsActive: boolean;
    VendorCompanyId?: number;
    VendorName?: string;
    SectionId?: number;
    Group?: string;
    PartNumber?: string;
    Cost?: number;
    Taxable: boolean;
    DeliveryId?: number;
    SupplierPartNumber?: string;
    RequiredProductId?: number;
    StartDays: number;
    AgreementMonths?: number;
    CheckNote?: string;
    VolumePrices: Array<CatalogVolumePriceDto>;
    OtherTiers: Array<ProductTierDto>;
    Version: string;
};


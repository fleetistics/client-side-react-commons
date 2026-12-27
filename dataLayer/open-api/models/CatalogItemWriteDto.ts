/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CatalogVolumePriceDto } from './CatalogVolumePriceDto';
export type CatalogItemWriteDto = {
    CategoryId?: number;
    Name?: string;
    Description?: string;
    Unit?: string;
    Price?: number;
    PriceNotSet?: boolean;
    VendorCompanyId?: number;
    SectionId?: number;
    Group?: string;
    PartNumber?: string;
    Cost?: number;
    Taxable?: boolean;
    DeliveryId?: number;
    SupplierPartNumber?: string;
    RequiredProductId?: number;
    StartDays?: number;
    AgreementMonths?: number;
    VolumePrices?: Array<CatalogVolumePriceDto>;
    ChecksOk?: boolean;
    Version?: string;
};


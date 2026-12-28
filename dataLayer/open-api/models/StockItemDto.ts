/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { StockFileDto } from './StockFileDto';
export type StockItemDto = {
    Id?: number;
    ProductId?: number;
    Name?: string;
    PartNumber?: string;
    Description?: string;
    TypeId?: number;
    UnitCost?: number;
    Quantity?: number;
    LocationId?: number;
    LocationName?: string;
    OrgUnitId?: number;
    OrgUnitName?: string;
    StatusId?: number;
    StateId?: number;
    VendorCompanyId?: number;
    VendorName?: string;
    ReorderPoint?: number;
    MinOrder?: number;
    BundleQuantity?: number;
    BundlePrice?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ArchivedDate?: number;
    Version?: number;
    Files: Array<StockFileDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSignStep } from './SalesSignStep';
import type { SalesSiteDto } from './SalesSiteDto';
export type SalesSignDto = {
    RevisionNo?: number;
    Version?: number;
    Agreed?: boolean;
    Name?: string;
    Consented?: boolean;
    Title?: string;
    TimeZone?: string;
    Screen?: string;
    Steps?: Array<SalesSignStep>;
    Site?: SalesSiteDto;
    SaveSiteAsDefault?: boolean;
    PaymentMethodId?: number;
    PurchaseOrderNumber?: string;
    PurchaseOrderDate?: string;
    PurchaseOrderLimit?: number;
    PurchaseOrderExpiry?: string;
};


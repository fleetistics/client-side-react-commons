/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseInvoiceListItemDto } from './PurchaseInvoiceListItemDto';
import type { PurchaseInvoiceSummaryDto } from './PurchaseInvoiceSummaryDto';
export type PurchaseInvoiceListDto = {
    Items: Array<PurchaseInvoiceListItemDto>;
    TotalMatching: number;
    Page: number;
    PageSize: number;
    Summary: PurchaseInvoiceSummaryDto;
};


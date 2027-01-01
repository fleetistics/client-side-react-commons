/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseItemDto } from './PurchaseItemDto';
export type PurchaseOrderListItemDto = {
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    IssueDate: string;
    SourceQuoteId: number;
    SourceQuoteNumber: string;
    Total: number;
    RecurringMonthly: number;
    InvoiceId?: number;
    InvoiceNumber?: string;
    IsSalesOrder: boolean;
    Items: Array<PurchaseItemDto>;
    Stage?: string;
};


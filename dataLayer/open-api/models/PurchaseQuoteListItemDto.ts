/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseItemDto } from './PurchaseItemDto';
export type PurchaseQuoteListItemDto = {
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    IsSalesQuote: boolean;
    IssueDate: string;
    ExpiryDate: string;
    Total: number;
    RecurringMonthly: number;
    OrderId?: number;
    OrderNumber?: string;
    Items: Array<PurchaseItemDto>;
    SupplierContact?: string;
};


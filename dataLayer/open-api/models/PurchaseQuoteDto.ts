/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseLineDto } from './PurchaseLineDto';
export type PurchaseQuoteDto = {
    BuyerCompanyName: string;
    BuyerContactName: string;
    BuyerContactEmail?: string;
    TaxRate: number;
    Subtotal: number;
    TaxAmount: number;
    CustomerNotes?: string;
    Lines: Array<PurchaseLineDto>;
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    IssueDate: string;
    ExpiryDate: string;
    Total: number;
    RecurringMonthly: number;
    OrderId?: number;
    OrderNumber?: string;
};


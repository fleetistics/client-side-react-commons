/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuoteLineDto } from './QuoteLineDto';
export type QuoteDto = {
    SellerName: string;
    TaxRate: number;
    TaxLater?: boolean;
    Subtotal: number;
    TaxAmount: number;
    CustomerNotes?: string;
    InternalNotes?: string;
    Lines: Array<QuoteLineDto>;
    Version: number;
    Id: number;
    Number: string;
    StatusId: number;
    IsExpired: boolean;
    BuyerCompanyId: number;
    BuyerCompanyName: string;
    BuyerContactUserId: number;
    BuyerContactName: string;
    BuyerContactEmail?: string;
    IssueDate: string;
    ExpiryDate: string;
    Total: number;
    RecurringMonthly: number;
    IsCustomerRequest: boolean;
    OrderId?: number;
    OrderNumber?: string;
    LineCount?: number;
    Units?: number;
    IsSigned?: boolean;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseLineDto } from './PurchaseLineDto';
export type PurchaseOrderDto = {
    BuyerContactName?: string;
    BuyerContactEmail?: string;
    TaxRate: number;
    Subtotal: number;
    DiscountPercent: number;
    DiscountAmount: number;
    ShippingMethodName?: string;
    ShippingCost: number;
    ShipToAddress?: string;
    TaxAmount: number;
    PaymentTermName: string;
    CustomerNotes?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    Lines: Array<PurchaseLineDto>;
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
};


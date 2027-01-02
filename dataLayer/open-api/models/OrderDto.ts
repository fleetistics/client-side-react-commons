/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuoteLineDto } from './QuoteLineDto';
export type OrderDto = {
    PurchaseOrderNumber?: string;
    PreferredPaymentMethod?: string;
    SellerName: string;
    BuyerContactEmail?: string;
    TaxRate: number;
    TaxLater?: boolean;
    Subtotal: number;
    DiscountPercent: number;
    DiscountAmount: number;
    ShippingMethodId?: number;
    ShippingMethodName?: string;
    ShippingCost: number;
    ShipToAddress?: string;
    TaxAmount: number;
    PaymentTermId: number;
    PaymentTermName: string;
    CustomerNotes?: string;
    InternalNotes?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    ClosedByName?: string;
    CancelReason?: string;
    InvoiceId?: number;
    InvoiceNumber?: string;
    Lines: Array<QuoteLineDto>;
    PreparedByName?: string;
    SignedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedAt?: number;
    TermsTitle?: string;
    TermsVersion?: string;
    Id: number;
    Number: string;
    StatusId: number;
    BuyerCompanyId: number;
    BuyerCompanyName: string;
    BuyerContactUserId?: number;
    BuyerContactName?: string;
    IssueDate: string;
    SourceQuoteId: number;
    SourceQuoteNumber: string;
    Total: number;
    RecurringMonthly: number;
    LineCount?: number;
    Units?: number;
    LatestInvoiceNumber?: string;
    IsSigned?: boolean;
    Payment?: string;
};


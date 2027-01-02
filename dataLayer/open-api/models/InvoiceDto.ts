/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceEventDto } from './InvoiceEventDto';
import type { InvoiceLineDto } from './InvoiceLineDto';
import type { InvoicePaymentDto } from './InvoicePaymentDto';
import type { InvoiceRemitToDto } from './InvoiceRemitToDto';
import type { InvoiceTaxDto } from './InvoiceTaxDto';
export type InvoiceDto = {
    PurchaseOrderNumber?: string;
    PreferredPaymentMethod?: string;
    PaymentMethodIds?: Array<number>;
    SellerName: string;
    BuyerContactUserId?: number;
    BuyerContactName?: string;
    BuyerContactEmail?: string;
    BuyerAddress?: string;
    IsSnapshot: boolean;
    PaymentTermId: number;
    PaymentTermName: string;
    TaxRate: number;
    Subtotal: number;
    DiscountPercent: number;
    DiscountAmount: number;
    ShippingMethodName?: string;
    ShippingCost: number;
    ShipToAddress?: string;
    TaxAmount: number;
    SalesTax?: InvoiceTaxDto;
    CanUseSalesTaxSettings?: boolean;
    CustomerNotes?: string;
    InternalNotes?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    IssuedAt?: number;
    IssuedByName?: string;
    PaidAmount: number;
    WrittenOffAmount: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    ClosedByName?: string;
    Reason?: string;
    RemitTo?: InvoiceRemitToDto;
    Lines: Array<InvoiceLineDto>;
    Payments: Array<InvoicePaymentDto>;
    Events: Array<InvoiceEventDto>;
    Version: number;
    Id: number;
    Number: string;
    StatusId: number;
    ShownStatus: string;
    BuyerCompanyId: number;
    BuyerName: string;
    SourceKind: string;
    QuoteNumber?: string;
    SourceOrderId?: number;
    SourceOrderNumber?: string;
    JobId?: number;
    JobNumber?: number;
    BilledMonth?: string;
    IssueDate?: string;
    DueDate?: string;
    Total: number;
    Balance: number;
    DaysPastDue?: number;
    IsArchived: boolean;
};


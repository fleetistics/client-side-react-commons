/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceRemitToDto } from './InvoiceRemitToDto';
import type { InvoiceTaxLineDto } from './InvoiceTaxLineDto';
import type { PurchaseInvoiceLineDto } from './PurchaseInvoiceLineDto';
import type { PurchasePaymentDto } from './PurchasePaymentDto';
export type PurchaseInvoiceDto = {
    PurchaseOrderNumber?: string;
    PreferredPaymentMethod?: string;
    BuyerName: string;
    BuyerAddress?: string;
    BuyerContactName?: string;
    BuyerContactEmail?: string;
    PaymentTermName: string;
    TaxRate: number;
    Subtotal: number;
    DiscountPercent: number;
    DiscountAmount: number;
    ShippingCost: number;
    ShipToAddress?: string;
    TaxAmount: number;
    TaxLines?: Array<InvoiceTaxLineDto>;
    CustomerNotes?: string;
    PaidAmount: number;
    WrittenOffAmount: number;
    RemitTo?: InvoiceRemitToDto;
    Lines: Array<PurchaseInvoiceLineDto>;
    Payments: Array<PurchasePaymentDto>;
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    SourceKind: string;
    SourceOrderId?: number;
    SourceOrderNumber?: string;
    BilledMonth?: string;
    IssueDate: string;
    DueDate: string;
    Total: number;
    Balance: number;
    DaysPastDue?: number;
};


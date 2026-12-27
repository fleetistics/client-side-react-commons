/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceRemitToDto } from './InvoiceRemitToDto';
import type { PurchaseChargeDto } from './PurchaseChargeDto';
import type { PurchaseLastPaymentDto } from './PurchaseLastPaymentDto';
import type { PurchaseNextInvoiceDto } from './PurchaseNextInvoiceDto';
import type { PurchaseOpenInvoiceDto } from './PurchaseOpenInvoiceDto';
export type PurchaseAccountDto = {
    SellerCompanyId: number;
    SellerName: string;
    BuyerName: string;
    CustomerSince?: string;
    Status: string;
    Plans: Array<PurchaseChargeDto>;
    MonthlyTotal: number;
    NextInvoice?: PurchaseNextInvoiceDto;
    ContactName?: string;
    ContactEmail?: string;
    Address?: string;
    ContactPhone?: string;
    PurchaseOrderNumber?: string;
    RemitTo?: InvoiceRemitToDto;
    LastPayment?: PurchaseLastPaymentDto;
    PaymentTermName: string;
    TaxExempt: boolean;
    OpenBalance: number;
    OverdueAmount: number;
    OpenInvoiceCount: number;
    OpenInvoices: Array<PurchaseOpenInvoiceDto>;
    QuotesToSign: number;
};


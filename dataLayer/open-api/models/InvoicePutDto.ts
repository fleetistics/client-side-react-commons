/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceLineInDto } from './InvoiceLineInDto';
export type InvoicePutDto = {
    BuyerCompanyId?: number;
    BuyerContactUserId?: number;
    PaymentTermId?: number;
    DiscountPercent?: number;
    ShippingCost?: number;
    Lines?: Array<InvoiceLineInDto>;
    CustomerNotes?: string;
    InternalNotes?: string;
    Version?: number;
};


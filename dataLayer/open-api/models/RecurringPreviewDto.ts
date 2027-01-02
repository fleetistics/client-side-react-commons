/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RecurringPreviewInvoiceDto } from './RecurringPreviewInvoiceDto';
export type RecurringPreviewDto = {
    Month: string;
    Invoices: Array<RecurringPreviewInvoiceDto>;
    HasMore: boolean;
    AccessFee?: number;
};


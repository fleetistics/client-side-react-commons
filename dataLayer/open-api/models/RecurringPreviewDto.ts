/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RecurringPreviewInvoiceDto } from './RecurringPreviewInvoiceDto';
export type RecurringPreviewDto = {
    UsesStateRules?: boolean;
    Month: string;
    Invoices: Array<RecurringPreviewInvoiceDto>;
    HasMore: boolean;
    AccessFee?: number;
};


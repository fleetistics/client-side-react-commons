/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RecurringPreviewLineDto } from './RecurringPreviewLineDto';
export type RecurringPreviewInvoiceDto = {
    BuyerCompanyId: number;
    BuyerName: string;
    OrderNumbers: Array<string>;
    Lines: Array<RecurringPreviewLineDto>;
    Subtotal: number;
    TaxAmount: number;
    Total: number;
    AccessFee?: number;
    AccessFeeNote?: string;
};


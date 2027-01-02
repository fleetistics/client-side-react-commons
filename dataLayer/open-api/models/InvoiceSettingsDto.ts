/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderLookupItemDto } from './OrderLookupItemDto';
export type InvoiceSettingsDto = {
    Today: string;
    TimeZoneId: string;
    TaxRate: number;
    TaxRateIsSet: boolean;
    UsesStateRules?: boolean;
    PaymentMethods: Array<OrderLookupItemDto>;
    PaymentTerms: Array<OrderLookupItemDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesOptionDto } from './SalesOptionDto';
export type SalesQuoteSettingsDto = {
    Today?: string;
    TaxRate?: number;
    TaxLater?: boolean;
    IsTaxRateSet?: boolean;
    IsExempt?: boolean;
    Contacts: Array<SalesOptionDto>;
    Owners: Array<SalesOptionDto>;
    Opportunities: Array<SalesOptionDto>;
};


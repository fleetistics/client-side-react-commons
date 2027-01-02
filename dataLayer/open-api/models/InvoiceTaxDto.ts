/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceTaxLineDto } from './InvoiceTaxLineDto';
export type InvoiceTaxDto = {
    Lines: Array<InvoiceTaxLineDto>;
    IsApplied?: boolean;
    NeedsState?: boolean;
    State?: string;
    ChosenState?: string;
    ChosenPlace?: string;
    Notes: Array<string>;
};


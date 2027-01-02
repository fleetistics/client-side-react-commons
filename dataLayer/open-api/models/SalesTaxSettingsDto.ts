/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesTaxPlaceDto } from './SalesTaxPlaceDto';
import type { SalesTaxStateDto } from './SalesTaxStateDto';
export type SalesTaxSettingsDto = {
    CompanyName: string;
    Statement: string;
    TextVersion: string;
    Version?: number;
    Started?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastConfirmedAt?: number;
    States: Array<SalesTaxStateDto>;
    Places: Array<SalesTaxPlaceDto>;
};


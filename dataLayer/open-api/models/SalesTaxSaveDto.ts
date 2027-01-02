/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesTaxPlaceDto } from './SalesTaxPlaceDto';
import type { SalesTaxStateSaveDto } from './SalesTaxStateSaveDto';
export type SalesTaxSaveDto = {
    Version?: number;
    Agreed?: boolean;
    TextVersion: string;
    States: Array<SalesTaxStateSaveDto>;
    Places: Array<SalesTaxPlaceDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FuelTotalsDto } from './FuelTotalsDto';
import type { FuelTransactionRowDto } from './FuelTransactionRowDto';
export type FuelTransactionPageDto = {
    Items?: Array<FuelTransactionRowDto>;
    TotalMatching?: number;
    Totals?: FuelTotalsDto;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FuelSpendDispositionDto } from './FuelSpendDispositionDto';
import type { FuelSpendDriverDto } from './FuelSpendDriverDto';
import type { FuelSpendWeekDto } from './FuelSpendWeekDto';
export type FuelSpendSummaryDto = {
    From?: string;
    To?: string;
    Transactions?: number;
    FuelAmount?: number;
    DefAmount?: number;
    NonFuelAmount?: number;
    TotalAmount?: number;
    FillUps?: number;
    FillUpLitres?: number;
    FraudAmount?: number;
    Weeks: Array<FuelSpendWeekDto>;
    Dispositions: Array<FuelSpendDispositionDto>;
    Drivers: Array<FuelSpendDriverDto>;
};


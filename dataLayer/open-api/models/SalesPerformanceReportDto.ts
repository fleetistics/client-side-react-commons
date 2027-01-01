/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesMonthDto } from './SalesMonthDto';
import type { SalesReportGroupDto } from './SalesReportGroupDto';
export type SalesPerformanceReportDto = {
    OpenValue?: number;
    WeightedValue?: number;
    Won?: number;
    WonValue?: number;
    Lost?: number;
    WinRate?: number;
    AcceptedQuoteValue?: number;
    Collected?: number;
    Outstanding?: number;
    WonByMonth: Array<SalesMonthDto>;
    OpenByStage: Array<SalesReportGroupDto>;
};


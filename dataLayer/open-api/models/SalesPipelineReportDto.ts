/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesReportEntryDto } from './SalesReportEntryDto';
import type { SalesReportGroupDto } from './SalesReportGroupDto';
export type SalesPipelineReportDto = {
    Count?: number;
    Hot?: number;
    AverageFleet?: number;
    Value?: number;
    OpenOpportunities?: number;
    BySource: Array<SalesReportGroupDto>;
    ByTemperature: Array<SalesReportGroupDto>;
    ByOwner: Array<SalesReportGroupDto>;
    Items: Array<SalesReportEntryDto>;
    PageSize?: number;
};


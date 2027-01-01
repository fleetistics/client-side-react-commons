/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesReportActivityDto } from './SalesReportActivityDto';
import type { SalesReportGroupDto } from './SalesReportGroupDto';
export type SalesActivityReportDto = {
    From?: string;
    To?: string;
    Total?: number;
    Calls?: number;
    Meetings?: number;
    People?: number;
    ByType: Array<SalesReportGroupDto>;
    ByPerson: Array<SalesReportGroupDto>;
    Items: Array<SalesReportActivityDto>;
    PageSize?: number;
};


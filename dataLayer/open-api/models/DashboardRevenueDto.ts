/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DashboardGrowthDto } from './DashboardGrowthDto';
import type { DashboardMonthDto } from './DashboardMonthDto';
import type { DashboardNamedDto } from './DashboardNamedDto';
export type DashboardRevenueDto = {
    Mrr?: number;
    AnnualRunRate?: number;
    ActiveCharges?: number;
    MrrChangePercent?: number;
    CompareMonth?: string;
    Trend?: Array<DashboardMonthDto>;
    Products?: Array<DashboardNamedDto>;
    TopAccounts?: Array<DashboardNamedDto>;
    Growth?: Array<DashboardGrowthDto>;
};


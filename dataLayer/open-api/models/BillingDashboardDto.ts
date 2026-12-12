/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BillingQualityDto } from './BillingQualityDto';
import type { MrrPointDto } from './MrrPointDto';
import type { RevenueSliceDto } from './RevenueSliceDto';
import type { TopAccountDto } from './TopAccountDto';
export type BillingDashboardDto = {
    Range: number;
    Today: string;
    Mrr: number;
    MrrChangePct?: number;
    AnnualRunRate: number;
    ActiveCharges: number;
    CompletedOrderRevenue: number;
    CompletedOrderCount: number;
    PastDueAmount: number;
    PastDueAccounts: number;
    Trend: Array<MrrPointDto>;
    RevenueByProduct: Array<RevenueSliceDto>;
    TopAccounts: Array<TopAccountDto>;
    Quality: BillingQualityDto;
};


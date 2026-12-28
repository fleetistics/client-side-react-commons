/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RepairMonthDto } from './RepairMonthDto';
export type RepairRowDto = {
    CategoryId?: number;
    Repairs?: number;
    ActualCost?: number;
    WithoutCost?: number;
    EstimatedHours?: number;
    WithoutEstimate?: number;
    IsMostCommon?: boolean;
    Months?: Array<RepairMonthDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ExpenseCategorySumDto } from './ExpenseCategorySumDto';
export type ExpenseSummaryDto = {
    MonthTotal?: number;
    AwaitingCount?: number;
    AwaitingTotal?: number;
    ReimbursableApproved?: number;
    Spend?: number;
    SpendCount?: number;
    Categories: Array<ExpenseCategorySumDto>;
};


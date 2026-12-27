/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AdminMonthDto } from './AdminMonthDto';
import type { AdminSellerPlansDto } from './AdminSellerPlansDto';
export type AdminBillingDto = {
    HasSeller?: boolean;
    OpenBalance?: number;
    PastDueCount?: number;
    PastDueAmount?: number;
    Sellers?: Array<AdminSellerPlansDto>;
    NoBillingContact?: boolean;
    Months?: Array<AdminMonthDto>;
};


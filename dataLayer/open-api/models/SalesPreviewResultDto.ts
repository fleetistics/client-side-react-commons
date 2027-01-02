/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesLineDto } from './SalesLineDto';
export type SalesPreviewResultDto = {
    Lines: Array<SalesLineDto>;
    Subtotal: number;
    TaxRate: number;
    TaxLater?: boolean;
    TaxAmount: number;
    Total: number;
    Credit: number;
    CreditLeft: number;
    Due: number;
    RecurringMonthly: number;
    PromotionCode?: string;
    PromotionProblem?: string;
    AccountDiscountPercent: number;
    AccountDiscountReplaced: boolean;
    Problems: Array<string>;
    Warnings: Array<string>;
    Changes: Array<string>;
    AccessFeeNote?: string;
};


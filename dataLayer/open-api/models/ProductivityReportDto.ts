/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProductivityRowDto } from './ProductivityRowDto';
export type ProductivityReportDto = {
    PeriodLabel?: string;
    ComebackDays?: number;
    Rows?: Array<ProductivityRowDto>;
    Total?: ProductivityRowDto;
    OrdersWithoutCost?: number;
    OrdersWithoutHours?: number;
};


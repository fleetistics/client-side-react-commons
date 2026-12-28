/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ProductivityRowDto } from './ProductivityRowDto';
export type ProductivityReportDto = {
    PeriodLabel?: string | null;
    ComebackDays?: number;
    Rows?: Array<ProductivityRowDto> | null;
    Total?: ProductivityRowDto;
    OrdersWithoutCost?: number;
    OrdersWithoutHours?: number;
};


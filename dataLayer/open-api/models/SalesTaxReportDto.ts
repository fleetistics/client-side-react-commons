/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesTaxReportRowDto } from './SalesTaxReportRowDto';
export type SalesTaxReportDto = {
    CompanyName: string;
    Period: string;
    Year?: number;
    From?: string;
    To?: string;
    Total?: number;
    PageSize?: number;
    InvoiceTotal?: number;
    SalesTax?: number;
    Rows: Array<SalesTaxReportRowDto>;
};


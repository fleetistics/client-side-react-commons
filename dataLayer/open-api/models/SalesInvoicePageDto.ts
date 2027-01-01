/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesInvoiceRowDto } from './SalesInvoiceRowDto';
import type { SalesInvoiceSummaryDto } from './SalesInvoiceSummaryDto';
export type SalesInvoicePageDto = {
    Items: Array<SalesInvoiceRowDto>;
    Total?: number;
    PageSize?: number;
    Summary: SalesInvoiceSummaryDto;
};


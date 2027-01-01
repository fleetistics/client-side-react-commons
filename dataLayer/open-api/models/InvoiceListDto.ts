/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceFilteredSummaryDto } from './InvoiceFilteredSummaryDto';
import type { InvoiceListItemDto } from './InvoiceListItemDto';
import type { InvoiceSummaryDto } from './InvoiceSummaryDto';
export type InvoiceListDto = {
    Items: Array<InvoiceListItemDto>;
    TotalMatching: number;
    Page: number;
    PageSize: number;
    Summary: InvoiceSummaryDto;
    Filtered: InvoiceFilteredSummaryDto;
    BeforeStatus: InvoiceFilteredSummaryDto;
    Today: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type InvoiceListItemDto = {
    Id: number;
    Number: string;
    StatusId: number;
    ShownStatus: string;
    BuyerCompanyId: number;
    BuyerName: string;
    SourceKind: string;
    QuoteNumber?: string;
    SourceOrderId?: number;
    SourceOrderNumber?: string;
    JobId?: number;
    JobNumber?: number;
    BilledMonth?: string;
    IssueDate?: string;
    DueDate?: string;
    Total: number;
    Balance: number;
    DaysPastDue?: number;
    IsArchived: boolean;
};


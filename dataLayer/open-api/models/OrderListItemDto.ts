/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type OrderListItemDto = {
    Id: number;
    Number: string;
    StatusId: number;
    BuyerCompanyId: number;
    BuyerCompanyName: string;
    BuyerContactUserId?: number;
    BuyerContactName?: string;
    IssueDate: string;
    SourceQuoteId: number;
    SourceQuoteNumber: string;
    Total: number;
    RecurringMonthly: number;
    LineCount?: number;
    Units?: number;
    LatestInvoiceNumber?: string;
    IsSigned?: boolean;
    Payment?: string;
};


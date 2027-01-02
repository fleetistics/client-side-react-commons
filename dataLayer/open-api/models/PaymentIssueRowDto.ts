/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type PaymentIssueRowDto = {
    BuyerCompanyId: number;
    AccountName: string;
    AccountNumber: string;
    Stage: string;
    InvoiceCount: number;
    PastDueAmount: number;
    OldestDueDate: string;
    OldestDaysPastDue: number;
    IsSuspended: boolean;
    OpenAmount: number;
    InvoiceId?: number;
    InvoiceNumber?: string;
    OrderId?: number;
    DueDate?: string;
    IsResolved?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ResolvedAt?: number;
    ResolvedByName?: string;
};


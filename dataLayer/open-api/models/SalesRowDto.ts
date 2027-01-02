/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SalesRowDto = {
    Id: number;
    Number: string;
    IsSalesQuote: boolean;
    State: string;
    IsExpired: boolean;
    BuyerCompanyId: number;
    AccountName: string;
    AccountNumber: string;
    ContactName: string;
    ContactEmail?: string;
    IssueDate: string;
    ExpiryDate: string;
    Due: number;
    RecurringMonthly: number;
    PaymentTerm?: string;
    CreatedByName: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RemindedAt?: number;
    OrderId?: number;
    OrderNumber?: string;
};


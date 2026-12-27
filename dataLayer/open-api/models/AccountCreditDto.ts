/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AccountCreditDto = {
    Id: number;
    Number: string;
    BuyerCompanyId: number;
    AccountName: string;
    Amount: number;
    Used: number;
    SetAside: number;
    Left: number;
    Reason: string;
    AuthorName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    VoidedAt?: number;
    VoidedByName?: string;
    VoidReason?: string;
    Version: string;
};


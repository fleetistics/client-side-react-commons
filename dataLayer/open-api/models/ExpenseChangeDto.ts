/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ExpenseChangeDto = {
    KindId?: number;
    FromStatusId?: number;
    ToStatusId?: number;
    FromTotal?: number;
    ToTotal?: number;
    AddedAssets: Array<string>;
    RemovedAssets: Array<string>;
    Reason?: string;
    UserName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ChangedDate?: number;
};


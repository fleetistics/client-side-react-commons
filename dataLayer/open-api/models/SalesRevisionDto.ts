/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SalesRevisionDto = {
    RevisionNo: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SentAt: number;
    SentByName: string;
    Message?: string;
    Changes: Array<string>;
    Total: number;
    RecurringMonthly: number;
};


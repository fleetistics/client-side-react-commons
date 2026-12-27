/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type JobDocumentRowDto = {
    Stage: string;
    Id: number;
    Number: string;
    JobId: number;
    JobNumber: number;
    JobTitle: string;
    CustomerName: string;
    ContactName: string;
    Total: number;
    StatusId?: number;
    IsExpired?: boolean;
    ShownStatus?: string;
    StepId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Updated: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CustomerNoticeRecipientDto = {
    Id?: number;
    CompanyName: string;
    Name: string;
    EmailStatusId?: number;
    Problem?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ReadDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DismissedDate?: number;
};


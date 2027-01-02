/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type MyMessagingNoticeDto = {
    IsStarred?: boolean;
    IsArchived?: boolean;
    Id?: number;
    SeverityId?: number;
    Title: string;
    Body: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    IsRead?: boolean;
};


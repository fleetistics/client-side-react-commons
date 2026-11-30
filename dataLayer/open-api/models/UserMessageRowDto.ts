/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UserMessageRowDto = {
    Id?: number;
    SenderUserId?: number;
    SenderName?: string;
    SenderEmail?: string;
    ToName?: string;
    Subject?: string;
    Message?: string;
    CategoryId?: number;
    PriorityId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Date?: number;
    StatusId?: number;
    IsStarred?: boolean;
    IsSent?: boolean;
};


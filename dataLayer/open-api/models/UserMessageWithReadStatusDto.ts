/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type UserMessageWithReadStatusDto = {
    Id?: number;
    CompanyId?: number;
    UserId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Date?: number;
    ToUserId?: number;
    Message?: string;
    Subject?: string;
    CategoryId?: number;
    PriorityId?: number;
    UserReadStatusId?: number;
    IsStarred?: boolean;
};


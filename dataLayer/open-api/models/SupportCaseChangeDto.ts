/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SupportCaseChangeDto = {
    Id?: number;
    KindId?: number;
    FromId?: number;
    ToId?: number;
    FromUser?: string;
    ToUser?: string;
    Reason?: string;
    IsFromSupport?: boolean;
    By?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
};


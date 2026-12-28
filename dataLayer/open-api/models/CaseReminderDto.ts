/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CaseReminderDto = {
    IsOn?: boolean;
    EveryDays?: number;
    Subject: string;
    Text: string;
    Version: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastSentDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FailedDate?: number;
    Problem?: string;
};


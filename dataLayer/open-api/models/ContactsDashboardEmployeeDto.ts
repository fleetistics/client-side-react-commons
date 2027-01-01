/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ContactsDashboardEmployeeDto = {
    UserId: number;
    Name: string;
    Total: number;
    Calls: number;
    Meetings: number;
    Emails: number;
    SiteVisits: number;
    Upcoming: number;
    LastActivityId?: number;
    LastActivitySubject?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastActivityDate?: number;
};


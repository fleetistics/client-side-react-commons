/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ActivityDto } from './ActivityDto';
export type ContactsDashboardActivitiesDto = {
    Activities: Array<ActivityDto>;
    Total: number;
    Logged: number;
    Upcoming: number;
    Overdue: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastLoggedDate?: number;
    CompanyContacts?: number;
};


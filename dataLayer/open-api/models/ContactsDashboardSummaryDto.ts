/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ContactsDashboardTypeDto } from './ContactsDashboardTypeDto';
export type ContactsDashboardSummaryDto = {
    Companies: number;
    ActiveAccounts: number;
    InactiveAccounts: number;
    Contacts: number;
    Employees: number;
    Logged: number;
    Upcoming: number;
    Overdue: number;
    LoggedByType: Array<ContactsDashboardTypeDto>;
};


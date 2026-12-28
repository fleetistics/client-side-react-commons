/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DashboardNamedDto } from './DashboardNamedDto';
import type { DashboardWeekDto } from './DashboardWeekDto';
export type DashboardJobProgressDto = {
    Weeks?: Array<DashboardWeekDto>;
    People?: Array<DashboardNamedDto>;
    From?: string;
    Today?: string;
};


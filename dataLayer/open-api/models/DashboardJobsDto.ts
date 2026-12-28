/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DashboardCountDto } from './DashboardCountDto';
import type { DashboardJobDto } from './DashboardJobDto';
import type { DashboardNamedDto } from './DashboardNamedDto';
export type DashboardJobsDto = {
    Steps?: Array<DashboardCountDto>;
    Kinds?: Array<DashboardCountDto>;
    Customers?: Array<DashboardNamedDto>;
    Upcoming?: Array<DashboardJobDto>;
    UpcomingTotal?: number;
};


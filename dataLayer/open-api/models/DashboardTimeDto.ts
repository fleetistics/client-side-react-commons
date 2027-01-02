/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DashboardTimeDayDto } from './DashboardTimeDayDto';
import type { DashboardTimePersonDto } from './DashboardTimePersonDto';
import type { DashboardTimeRequestDto } from './DashboardTimeRequestDto';
export type DashboardTimeDto = {
    Days?: number;
    Today?: string;
    Day?: string;
    WeeksFrom?: string;
    People?: Array<DashboardTimePersonDto>;
    Availability?: Array<DashboardTimeDayDto>;
    Upcoming?: Array<DashboardTimeRequestDto>;
    Waiting?: Array<DashboardTimeRequestDto>;
    ToReview?: number;
    ClockedIn?: number;
};


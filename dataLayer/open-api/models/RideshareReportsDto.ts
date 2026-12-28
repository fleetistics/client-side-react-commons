/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareIssueDto } from './RideshareIssueDto';
import type { RideshareMonthDto } from './RideshareMonthDto';
import type { RideshareReservationRowDto } from './RideshareReservationRowDto';
import type { RideshareUtilizationDto } from './RideshareUtilizationDto';
export type RideshareReportsDto = {
    TimeZoneId?: string;
    Utilization?: Array<RideshareUtilizationDto>;
    Months?: Array<RideshareMonthDto>;
    LateTotal?: number;
    Late?: Array<RideshareReservationRowDto>;
    IssueTotal?: number;
    Issues?: Array<RideshareIssueDto>;
};


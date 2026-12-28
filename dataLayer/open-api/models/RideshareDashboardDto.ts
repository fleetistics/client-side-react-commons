/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareIssueDto } from './RideshareIssueDto';
import type { RideshareReservationRowDto } from './RideshareReservationRowDto';
export type RideshareDashboardDto = {
    Pickups?: Array<RideshareReservationRowDto>;
    Out?: Array<RideshareReservationRowDto>;
    Issues?: Array<RideshareIssueDto>;
    TimeZoneId?: string;
};


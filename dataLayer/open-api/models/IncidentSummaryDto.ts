/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { IncidentTypeCountDto } from './IncidentTypeCountDto';
export type IncidentSummaryDto = {
    Total?: number;
    Open?: number;
    CriticalOpen?: number;
    InjuryOpen?: number;
    ThisMonth?: number;
    Types: Array<IncidentTypeCountDto>;
};


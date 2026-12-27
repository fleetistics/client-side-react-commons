/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FleetGeofenceEventDto } from './FleetGeofenceEventDto';
export type FleetGeofenceActivityDto = {
    TimeZoneId: string;
    Today?: string;
    EventsToday?: number;
    AlertsToday?: number;
    Events: Array<FleetGeofenceEventDto>;
};


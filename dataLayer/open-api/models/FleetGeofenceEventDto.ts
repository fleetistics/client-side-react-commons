/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type FleetGeofenceEventDto = {
    Id?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    EventDate?: number;
    DirectionId?: number;
    IsAlert?: boolean;
    AssetCode: string;
    DriverName?: string;
    GeofenceName: string;
    GeofenceId?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RoadsideLogRowDto = {
    Id?: number;
    Number?: number;
    AssetCode?: string;
    DriverName?: string;
    TypeId?: number;
    Location?: string;
    WarningLights?: boolean;
    ObjectInRoad?: boolean;
    LaneBlocked?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    ResponseMinutes?: number;
    DowntimeMinutes?: number;
    Cost?: number;
    StatusId?: number;
};


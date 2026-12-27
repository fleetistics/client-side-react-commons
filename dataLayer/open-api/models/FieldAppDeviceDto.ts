/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type FieldAppDeviceDto = {
    Id?: number;
    Name?: string;
    PersonName?: string;
    IsHidden?: boolean;
    ActivityStatusId?: number;
    Speed?: number;
    Dir?: number;
    Latitude?: number;
    Longitude?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LatestUpdate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastLocationAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastCommunicationAt?: number;
    BatteryPercent?: number;
};


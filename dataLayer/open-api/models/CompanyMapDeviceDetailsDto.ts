/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MapDeviceSensorsDto } from './MapDeviceSensorsDto';
export type CompanyMapDeviceDetailsDto = {
    Id: number;
    Name?: string;
    SerialNumber: string;
    AssetTypeId?: number;
    TypeId?: number;
    ProviderId: number;
    UserId?: number;
    UserDisplayName?: string;
    IsHidden: boolean;
    Latitude?: number;
    Longitude?: number;
    Speed?: number;
    Dir?: number;
    ActivityStatusId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ActivitySince?: number;
    WarningFlags?: number;
    LocationAccuracyId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LatestUpdate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastCommunicationAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastLocationAt?: number;
    Sensors?: MapDeviceSensorsDto;
};


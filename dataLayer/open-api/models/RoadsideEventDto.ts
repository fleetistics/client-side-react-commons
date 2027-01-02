/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoadsideFileDto } from './RoadsideFileDto';
export type RoadsideEventDto = {
    Id?: number;
    Number?: number;
    AssetId?: number;
    GpsDeviceId?: number;
    AssetCode?: string;
    AssetName?: string;
    DriverUserId?: number;
    DriverName?: string;
    DriverPhone?: string;
    TypeId?: number;
    Location?: string;
    Latitude?: number;
    Longitude?: number;
    MileMarker?: string;
    CustomerJob?: string;
    WarningLights?: boolean;
    ObjectInRoad?: boolean;
    LaneBlocked?: boolean;
    Notes?: string;
    StatusId?: number;
    Provider?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ExpectedArrival?: number;
    WorkOrderId?: number;
    WorkOrderNumber?: number;
    Cost?: number;
    DowntimeMinutes?: number;
    Outcome?: string;
    CancelReason?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    CreatedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    AcknowledgedDate?: number;
    AcknowledgedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DispatchedDate?: number;
    DispatchedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ResolvedDate?: number;
    ResolvedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CancelledDate?: number;
    CancelledByName?: string;
    Version?: string;
    Files?: Array<RoadsideFileDto>;
};


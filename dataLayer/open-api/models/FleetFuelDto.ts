/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { FleetFuelBucketDto } from './FleetFuelBucketDto';
import type { FleetFuelDeviceDto } from './FleetFuelDeviceDto';
import type { FleetFuelTotalsDto } from './FleetFuelTotalsDto';
export type FleetFuelDto = {
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    From?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    To?: number;
    BucketDays?: number;
    Totals?: FleetFuelTotalsDto;
    Devices?: Array<FleetFuelDeviceDto>;
    Buckets?: Array<FleetFuelBucketDto>;
};


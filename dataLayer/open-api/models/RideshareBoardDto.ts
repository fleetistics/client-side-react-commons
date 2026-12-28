/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareBoardAssetDto } from './RideshareBoardAssetDto';
import type { RideshareBoardDayDto } from './RideshareBoardDayDto';
import type { RideshareReservationRowDto } from './RideshareReservationRowDto';
export type RideshareBoardDto = {
    From?: string;
    Today?: string;
    TimeZoneId?: string;
    Days?: Array<RideshareBoardDayDto>;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    End?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Now?: number;
    Assets?: Array<RideshareBoardAssetDto>;
    Reservations?: Array<RideshareReservationRowDto>;
};


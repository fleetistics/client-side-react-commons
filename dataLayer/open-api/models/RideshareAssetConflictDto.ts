/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareReservationRowDto } from './RideshareReservationRowDto';
export type RideshareAssetConflictDto = {
    type?: string;
    title?: string;
    status?: number;
    detail?: string;
    instance?: string;
    Reservations?: Array<RideshareReservationRowDto>;
    TimeZoneId?: string;
};


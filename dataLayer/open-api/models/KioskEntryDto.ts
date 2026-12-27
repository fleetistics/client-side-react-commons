/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { KioskChangeDto } from './KioskChangeDto';
export type KioskEntryDto = {
    Id?: number;
    UserId?: number;
    PersonName?: string;
    Department?: string;
    ActionId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    OccurredDate?: number;
    IsUnusual?: boolean;
    HasPhoto?: boolean;
    NoPhotoReasonId?: number;
    Latitude?: number;
    Longitude?: number;
    AccuracyMeters?: number;
    StatusId?: number;
    PtoNumber?: number;
    PtoTypeId?: number;
    PtoOtherType?: string;
    PtoStartDate?: string;
    PtoEndDate?: string;
    RecordedByName?: string;
    StatusByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StatusDate?: number;
    StatusNote?: string;
    Changes?: Array<KioskChangeDto>;
};


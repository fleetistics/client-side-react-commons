/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type KioskGuestDto = {
    Id?: number;
    GuestName: string;
    Visiting: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    OccurredDate?: number;
    HasPhoto?: boolean;
    NoPhotoReasonId?: number;
    Latitude?: number;
    Longitude?: number;
    AccuracyMeters?: number;
    RecordedByName?: string;
};


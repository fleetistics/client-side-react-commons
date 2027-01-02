/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RideshareAssetDto = {
    Id?: number;
    Code?: string;
    Name?: string;
    ModeId?: number;
    ParkingSpace?: string;
    Version?: string;
    IsOutOfService?: boolean;
    IsOut?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    NextStart?: number;
    NextDriver?: string;
    Reservations?: number;
    KeyBoxSerial?: string;
};


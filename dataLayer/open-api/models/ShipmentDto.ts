/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ShipmentItemDto } from './ShipmentItemDto';
import type { ShipmentPhotoDto } from './ShipmentPhotoDto';
export type ShipmentDto = {
    Id: number;
    Number: number;
    ShippedDate: string;
    ShippedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CancelledAt?: number;
    CancelReason?: string;
    Items: Array<ShipmentItemDto>;
    Photos: Array<ShipmentPhotoDto>;
};


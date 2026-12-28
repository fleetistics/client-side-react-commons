/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { VendorOrderReceiptLineDto } from './VendorOrderReceiptLineDto';
export type VendorOrderReceiptDto = {
    Id?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Date?: number;
    By?: string;
    Note?: string;
    Lines: Array<VendorOrderReceiptLineDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RideshareKeyBoxDto = {
    Id?: number;
    Serial?: string;
    CompanyAssetId?: number;
    AssetCode?: string;
    AssetName?: string;
    Version?: string;
    MovedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    MovedDate?: number;
    OpenReservations?: Array<string>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RideshareReservationRowDto = {
    Id?: number;
    Number?: string;
    CompanyAssetId?: number;
    AssetCode?: string;
    AssetName?: string;
    DriverUserId?: number;
    DriverName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Start?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    End?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    BusyFrom?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ReturnedDate?: number;
    StatusId?: number;
    IsLate?: boolean;
    IsOverdue?: boolean;
    FuelOut?: number;
    FuelIn?: number;
    IssueCount?: number;
};


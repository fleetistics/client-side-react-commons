/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareBreakdownContactDto } from './RideshareBreakdownContactDto';
import type { RideshareEmailDto } from './RideshareEmailDto';
import type { RideshareFileDto } from './RideshareFileDto';
import type { RideshareInspectionDto } from './RideshareInspectionDto';
import type { RideshareIssueDto } from './RideshareIssueDto';
export type RideshareReservationDto = {
    Version?: string;
    Purpose?: string;
    StartLocal?: string;
    EndLocal?: string;
    TimeZoneId?: string;
    ParkingSpace?: string;
    KeyBoxSerial?: string;
    BreakdownWhatToDo?: string;
    BreakdownContacts?: Array<RideshareBreakdownContactDto>;
    IsOutOfService?: boolean;
    CreatedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    CanceledBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CanceledDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    OutDate?: number;
    Inspections?: Array<RideshareInspectionDto>;
    Files?: Array<RideshareFileDto>;
    Issues?: Array<RideshareIssueDto>;
    Emails?: Array<RideshareEmailDto>;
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


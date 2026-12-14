/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type OrgTransferDto = {
    Id?: number;
    KindId?: number;
    AssetId?: number;
    AssetCode?: string;
    UserId?: number;
    UserDisplayName?: string;
    FromOrgUnitId?: number;
    FromOrgUnitName?: string;
    ToOrgUnitId?: number;
    ToOrgUnitName?: string;
    Until?: string;
    Reason?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    CreatedByUserId?: number;
    CreatedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ReturnedDate?: number;
    ReturnedByUserId?: number;
    ReturnedByName?: string;
    IsOverdue?: boolean;
};


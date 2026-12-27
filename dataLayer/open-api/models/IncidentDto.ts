/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { IncidentChangeDto } from './IncidentChangeDto';
import type { IncidentFileDto } from './IncidentFileDto';
import type { IncidentShareDto } from './IncidentShareDto';
export type IncidentDto = {
    Id?: number;
    Code: string;
    TypeId?: number;
    Summary: string;
    IncidentDate?: string;
    IncidentTime?: string;
    SeverityId?: number;
    StatusId?: number;
    Location: string;
    Description: string;
    AssetId?: number;
    AssetCode?: string;
    DriverUserId?: number;
    DriverName?: string;
    DriverActive?: boolean;
    ReportedBy?: string;
    Witnesses?: string;
    HasThirdParty?: boolean;
    ThirdPartyName?: string;
    ThirdPartyPhone?: string;
    ThirdPartyInsurance?: string;
    HasInjuries?: boolean;
    InjuryDetails?: string;
    HasAuthorityReport?: boolean;
    AuthorityReportNumber?: string;
    CreatedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    Files: Array<IncidentFileDto>;
    History: Array<IncidentChangeDto>;
    Shares: Array<IncidentShareDto>;
    Version: string;
};


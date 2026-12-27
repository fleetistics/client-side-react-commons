/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type IncidentPatchDto = {
    Version?: string;
    TypeId?: number;
    Summary?: string;
    IncidentDate?: string;
    IncidentTime?: string | null;
    SeverityId?: number;
    StatusId?: number;
    Location?: string;
    Description?: string;
    AssetId?: number | null;
    DriverUserId?: number | null;
    ReportedBy?: string | null;
    Witnesses?: string | null;
    HasThirdParty?: boolean;
    ThirdPartyName?: string | null;
    ThirdPartyPhone?: string | null;
    ThirdPartyInsurance?: string | null;
    HasInjuries?: boolean;
    InjuryDetails?: string | null;
    HasAuthorityReport?: boolean;
    AuthorityReportNumber?: string | null;
};


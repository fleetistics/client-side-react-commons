/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type IncidentCreateDto = {
    TypeId?: number;
    Summary?: string;
    IncidentDate?: string;
    IncidentTime?: string;
    SeverityId?: number;
    Location?: string;
    Description?: string;
    AssetId?: number;
    DriverUserId?: number;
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
};


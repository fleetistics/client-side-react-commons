/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type CustomerNoticeDto = {
    ShownTitle: string;
    ShownBody: string;
    ShownName?: string;
    ShownCompany?: string;
    CompanyNames: Array<string>;
    Id?: number;
    Title: string;
    SeverityId?: number;
    TemplateName?: string;
    AllCompanies?: boolean;
    CompanyName?: string;
    CompanyCount?: number;
    PeopleCount?: number;
    RoleNames: Array<string>;
    InBell?: boolean;
    InWindow?: boolean;
    ByEmail?: boolean;
    EmailSent?: number;
    EmailFailed?: number;
    EmailOpen?: number;
    StatusId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    EndDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LiftedDate?: number;
    LiftedBy?: string;
    SentBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
};


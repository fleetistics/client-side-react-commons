/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ContactPersonDto = {
    Id: number;
    Name: string;
    IsEmployee: boolean;
    FirstName?: string;
    LastName?: string;
    Title?: string;
    Email?: string;
    Phone?: string;
    Mobile?: string;
    ContactTypeId?: number;
    EmployeeStatusId?: number;
    LeadSourceId?: number;
    StatusId: number;
    KindId: number;
    IsPrivate: boolean;
    IsPrimary: boolean;
    CompanyId?: number;
    CompanyName?: string;
    SubTypeId?: number;
    LocationId?: number;
    LocationName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ArchivedDate?: number;
    ArchivedByName?: string;
    ArchiveReasonId?: number;
    ArchiveNote?: string;
};


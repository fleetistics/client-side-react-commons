/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CitizenCaseFileDto } from './CitizenCaseFileDto';
import type { CitizenCaseHistoryDto } from './CitizenCaseHistoryDto';
export type CitizenCaseDto = {
    Id?: number;
    Number?: string;
    AreaName?: string;
    CategoryCode?: string;
    CategoryName?: string;
    SubName?: string;
    Description?: string;
    Location?: string;
    Latitude?: number;
    Longitude?: number;
    IsAnonymous?: boolean;
    ReporterName?: string;
    ReporterEmail?: string;
    ReporterPhone?: string;
    PriorityId?: number;
    StatusId?: number;
    DepartmentCode?: string;
    SuggestedDepartmentCode?: string;
    SourceId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    JobId?: number;
    JobNumber?: number;
    JobStepName?: string;
    Version?: string;
    Files?: Array<CitizenCaseFileDto>;
    History?: Array<CitizenCaseHistoryDto>;
};


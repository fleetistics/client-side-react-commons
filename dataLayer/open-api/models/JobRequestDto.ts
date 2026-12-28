/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobHistoryDto } from './JobHistoryDto';
export type JobRequestDto = {
    Id?: number;
    Number?: number;
    Title?: string;
    KindId?: number;
    Notes?: string;
    SourceId?: number;
    ReceivedDate?: string;
    AssessmentDate?: string;
    AssessmentTime?: string;
    AssessmentUserId?: number;
    AssessorName?: string;
    AssessmentDone?: boolean;
    AssessmentDoneDate?: string;
    Findings?: string;
    StatusId?: number;
    JobId?: number;
    JobNumber?: number;
    QuoteId?: number;
    QuoteNumber?: string;
    Version?: number;
    History: Array<JobHistoryDto>;
    ContactUserId?: number;
    ContactName?: string;
    CompanyName?: string;
    Phone?: string;
    Email?: string;
    SiteLabel?: string;
    Street?: string;
    City?: string;
    State?: string;
    Zip?: string;
    Item?: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobLineDto } from './JobLineDto';
import type { JobSiteDto } from './JobSiteDto';
export type UpdateJobDto = {
    Version?: number;
    Title?: string;
    ContactUserId?: number;
    Site?: JobSiteDto;
    Item?: string;
    AssetId?: number;
    Scope?: string;
    AssigneeUserId?: number;
    PlannedDate?: string;
    PlannedTime?: string;
    DurationMinutes?: number;
    Lines?: Array<JobLineDto>;
};


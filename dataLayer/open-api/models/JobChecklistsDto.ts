/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ChecklistTemplateDto } from './ChecklistTemplateDto';
import type { JobChecklistDto } from './JobChecklistDto';
export type JobChecklistsDto = {
    IsReadOnly?: boolean;
    Checklists?: Array<JobChecklistDto>;
    CanAdd?: Array<ChecklistTemplateDto>;
};


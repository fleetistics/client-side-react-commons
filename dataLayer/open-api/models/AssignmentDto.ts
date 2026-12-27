/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AssignmentChangeDto } from './AssignmentChangeDto';
export type AssignmentDto = {
    Id?: number;
    DueDate?: string;
    AudienceId?: number;
    CreatedBy: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CanceledDate?: number;
    NotStarted?: number;
    InProgress?: number;
    Overdue?: number;
    Passed?: number;
    Changes: Array<AssignmentChangeDto>;
    Version?: number;
};


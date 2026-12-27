/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type JobTaskDto = {
    Id: number;
    Number: number;
    Title: string;
    TypeId: number;
    AssigneeUserId?: number;
    AssigneeName?: string;
    DueDate: string;
    IsOverdue: boolean;
    PriorityId: number;
    StatusId: number;
    DoneByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DoneDate?: number;
    Version: number;
    JobId: number;
    JobNumber: number;
    JobTitle: string;
    ContactName: string;
    CompanyName?: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ServiceSchedulePatchDto = {
    Version?: string;
    Task?: string;
    CategoryId?: number | null;
    PriorityId?: number;
    EstimatedHours?: number | null;
    IsActive?: boolean;
    TimeValue?: number | null;
    TimeUnitId?: number | null;
    DistanceIntervalMeters?: number | null;
    EngineIntervalSeconds?: number | null;
    LastServiceDate?: string | null;
    LastServiceMeters?: number | null;
    LastServiceEngineSeconds?: number | null;
};


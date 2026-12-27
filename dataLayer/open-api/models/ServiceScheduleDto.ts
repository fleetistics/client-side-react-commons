/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ServiceScheduleDto = {
    Id?: number;
    Number?: number;
    AssetId?: number;
    AssetCode: string;
    Task: string;
    CategoryId?: number;
    PriorityId?: number;
    EstimatedHours?: number;
    IsActive?: boolean;
    TimeValue?: number;
    TimeUnitId?: number;
    DistanceIntervalMeters?: number;
    EngineIntervalSeconds?: number;
    LastServiceDate?: string;
    LastServiceMeters?: number;
    LastServiceEngineSeconds?: number;
    OdometerKept?: boolean;
    EngineKept?: boolean;
    OpenOrderId?: number;
    OpenOrderNumber?: number;
    Version: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type ServiceScheduleRowDto = {
    Id?: number;
    Number?: number;
    AssetId?: number;
    AssetCode: string;
    Task: string;
    CategoryId?: number;
    PriorityId?: number;
    EstimatedHours?: number;
    IsActive?: boolean;
    State?: number;
    Trigger?: number;
    DueDate?: string;
    DaysLeft?: number;
    RemainingMeters?: number;
    RemainingEngineSeconds?: number;
    NoOdometer?: boolean;
    NoEngine?: boolean;
    OdometerKept?: boolean;
    EngineKept?: boolean;
    OpenOrderId?: number;
    OpenOrderNumber?: number;
    Version: string;
};


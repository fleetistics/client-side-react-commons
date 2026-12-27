/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type WorkOrderPatchDto = {
    Version?: string;
    ActionId?: number;
    AssetId?: number;
    Title?: string;
    StatusId?: number;
    PriorityId?: number;
    SourceId?: number | null;
    CategoryId?: number | null;
    RepairTypeId?: number;
    ServiceLocationId?: number;
    Vendor?: string | null;
    PoNumber?: string | null;
    DueDate?: string | null;
    ScheduledDate?: string | null;
    ScheduledTime?: string | null;
    AssigneeUserId?: number | null;
    IsOutOfService?: boolean;
    EstimatedHours?: number | null;
    ActualHours?: number | null;
    EstimatedParts?: number | null;
    EstimatedLabor?: number | null;
    ActualParts?: number | null;
    ActualLabor?: number | null;
    Description?: string | null;
    SymptomIds?: any[] | null;
    DtcCodes?: string | null;
    CompletionNotes?: string | null;
    MeterMeters?: number | null;
    MeterEngineSeconds?: number | null;
};


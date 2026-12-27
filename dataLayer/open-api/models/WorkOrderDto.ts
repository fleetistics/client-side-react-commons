/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WorkOrderPhotoDto } from './WorkOrderPhotoDto';
import type { WorkOrderServiceDto } from './WorkOrderServiceDto';
export type WorkOrderDto = {
    Id?: number;
    Number?: number;
    AssetId?: number;
    AssetCode: string;
    Title: string;
    StatusId?: number;
    PriorityId?: number;
    SourceId?: number;
    CategoryId?: number;
    RepairTypeId?: number;
    ServiceLocationId?: number;
    Vendor?: string;
    PoNumber?: string;
    DueDate?: string;
    ScheduledDate?: string;
    ScheduledTime?: string;
    AssigneeUserId?: number;
    AssigneeName?: string;
    AssigneeActive?: boolean;
    IsOutOfService?: boolean;
    EstimatedHours?: number;
    ActualHours?: number;
    EstimatedParts?: number;
    EstimatedLabor?: number;
    ActualParts?: number;
    ActualLabor?: number;
    Description?: string;
    SymptomIds: Array<number>;
    DtcCodes?: string;
    CompletionNotes?: string;
    MeterMeters?: number;
    MeterEngineSeconds?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CompletedDate?: number;
    Photos: Array<WorkOrderPhotoDto>;
    Services: Array<WorkOrderServiceDto>;
    Version: string;
};


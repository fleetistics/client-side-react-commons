/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WorkOrderArchiveDto } from './WorkOrderArchiveDto';
export type WorkOrderFromServicesDto = {
    ScheduleIds?: Array<number>;
    Archive?: Array<WorkOrderArchiveDto>;
    AssetId?: number;
    Title?: string;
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
    IsOutOfService?: boolean;
    EstimatedHours?: number;
    EstimatedParts?: number;
    EstimatedLabor?: number;
    Description?: string;
    SymptomIds?: Array<number>;
    DtcCodes?: string;
    MeterMeters?: number;
    MeterEngineSeconds?: number;
};


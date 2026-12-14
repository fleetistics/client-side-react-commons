/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type PipelineEntryDto = {
    Id: number;
    CompanyId: number;
    CompanyName: string;
    City?: string;
    ContactUserId?: number;
    ContactName?: string;
    ContactTitle?: string;
    ContactEmail?: string;
    ContactPhone?: string;
    FleetVehicles?: number;
    OwnerUserId?: number;
    OwnerName?: string;
    LeadSourceId?: number;
    LeadSourceName?: string;
    StageId: number;
    TemperatureId: number;
    EstimatedValue: number;
    Notes?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastContactAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    Version: string;
};


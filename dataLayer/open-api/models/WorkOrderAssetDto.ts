/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { WorkOrderRowDto } from './WorkOrderRowDto';
export type WorkOrderAssetDto = {
    AssetId?: number;
    AssetCode: string;
    Year?: number;
    Make?: string;
    Model?: string;
    Vin?: string;
    IsSold?: boolean;
    OdometerMeters?: number;
    EngineSeconds?: number;
    OpenCount?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastServiceDate?: number;
    LastServiceNumber?: number;
    Orders: Array<WorkOrderRowDto>;
    TotalOrders?: number;
};


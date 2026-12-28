/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OutOfServiceOrderDto } from './OutOfServiceOrderDto';
export type OutOfServiceRowDto = {
    AssetId?: number;
    AssetCode?: string;
    Description?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    Since?: number;
    DaysOut?: number;
    PriorityId?: number;
    Orders?: Array<OutOfServiceOrderDto>;
};


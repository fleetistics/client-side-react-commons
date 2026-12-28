/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OutOfServiceOrderDto } from './OutOfServiceOrderDto';
export type OutOfServiceRowDto = {
    AssetId?: number;
    AssetCode?: string | null;
    Description?: string | null;
    Since?: string;
    DaysOut?: number;
    PriorityId?: number;
    Orders?: Array<OutOfServiceOrderDto> | null;
};


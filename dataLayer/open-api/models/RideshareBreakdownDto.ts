/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RideshareBreakdownContactDto } from './RideshareBreakdownContactDto';
export type RideshareBreakdownDto = {
    CanManage?: boolean;
    WhatToDo?: string;
    Contacts?: Array<RideshareBreakdownContactDto>;
    Version?: string;
    SavedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SavedDate?: number;
    TimeZoneId?: string;
};


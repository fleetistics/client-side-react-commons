/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RoadsideMemberDto } from './RoadsideMemberDto';
import type { RoadsideProviderDto } from './RoadsideProviderDto';
export type RoadsideSettingsDto = {
    NotifyOn?: boolean;
    RemindOn?: boolean;
    RemindMinutes?: number;
    CreateWorkOrder?: boolean;
    NotifyUserIds?: Array<number>;
    RemindUserIds?: Array<number>;
    Members?: Array<RoadsideMemberDto>;
    Providers?: Array<RoadsideProviderDto>;
    Version?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ChangedDate?: number;
    ChangedByName?: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JsonElement } from './JsonElement';
export type MapIconChangeLogEntryDto = {
    Id?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    UserId?: number;
    UserName?: string;
    CompanyId?: number;
    CompanyName?: string;
    ActionId?: number;
    Action?: string;
    IconId?: number;
    IconCode?: string;
    IconName?: string;
    ColorKey?: string;
    AssignmentId?: number;
    Details?: JsonElement;
};


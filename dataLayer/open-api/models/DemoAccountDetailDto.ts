/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DemoHistoryDto } from './DemoHistoryDto';
import type { DemoInvitationDto } from './DemoInvitationDto';
import type { DemoMemberDto } from './DemoMemberDto';
import type { DemoRoleDto } from './DemoRoleDto';
export type DemoAccountDetailDto = {
    Description?: string;
    Place?: string;
    SampleDataName?: string;
    FleetSize?: number;
    Customers?: Array<string>;
    Services?: Array<string>;
    CreatedBy?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    EndedDate?: number;
    ExtendDays?: number;
    Invitation?: DemoInvitationDto;
    Members?: Array<DemoMemberDto>;
    History?: Array<DemoHistoryDto>;
    Roles?: Array<DemoRoleDto>;
    Id?: number;
    Organization?: string;
    ContactName?: string;
    ContactEmail?: string;
    Industry?: string;
    IndustryName?: string;
    State?: string;
    LastDay?: string;
    DaysLeft?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate?: number;
    Version?: number;
};


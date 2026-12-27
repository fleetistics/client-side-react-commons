/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReportRunRowDto } from './ReportRunRowDto';
import type { ReportScheduleRecipientDto } from './ReportScheduleRecipientDto';
export type ReportScheduleDto = {
    Id?: number;
    ReportId?: number;
    ReportName: string;
    CadenceId?: number;
    Weekday?: number;
    MonthDay?: number;
    StartDate?: string;
    Time: string;
    TimeZone: string;
    PeriodId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    NextRun?: number;
    StatusId?: number;
    PauseReasonId?: number;
    Recipients: Array<ReportScheduleRecipientDto>;
    LastRun?: ReportRunRowDto;
    Version?: number;
};


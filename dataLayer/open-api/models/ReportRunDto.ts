/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReportRunRecipientDto } from './ReportRunRecipientDto';
export type ReportRunDto = {
    Recipients: Array<ReportRunRecipientDto>;
    Id?: number;
    ScheduleId?: number;
    ReportName: string;
    Frequency: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    PlannedTime?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FinishedDate?: number;
    IsManual?: boolean;
    RequestedBy?: string;
    PeriodId?: number;
    FromDate?: string;
    ToDate?: string;
    TimeZone: string;
    StatusId?: number;
    RowCount?: number;
    SizeBytes?: number;
    Problem?: string;
    HasFile?: boolean;
    People?: number;
    Sent?: number;
    Failed?: number;
};


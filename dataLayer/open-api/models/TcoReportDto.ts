/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReportNoteDto } from './ReportNoteDto';
import type { TcoCellDto } from './TcoCellDto';
import type { TcoRowDto } from './TcoRowDto';
import type { TcoSummaryDto } from './TcoSummaryDto';
export type TcoReportDto = {
    From?: string;
    To?: string;
    Months: Array<string>;
    Rows: Array<TcoRowDto>;
    MonthTotals: Array<TcoCellDto>;
    Total: TcoCellDto;
    Summary: TcoSummaryDto;
    Notes: Array<ReportNoteDto>;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    AsOf?: number;
    TimeZoneId: string;
};


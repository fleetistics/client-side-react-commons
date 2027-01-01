/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReportCellDto } from './ReportCellDto';
import type { ReportColumnDto } from './ReportColumnDto';
import type { ReportFigureDto } from './ReportFigureDto';
import type { ReportGroupDto } from './ReportGroupDto';
import type { ReportNoteDto } from './ReportNoteDto';
import type { ReportRowDto } from './ReportRowDto';
export type ReportTableDto = {
    Columns?: Array<ReportColumnDto>;
    Rows?: Array<ReportRowDto>;
    Totals?: Array<ReportCellDto>;
    Figures?: Array<ReportFigureDto>;
    ByAsset?: Array<ReportGroupDto>;
    Notes?: Array<ReportNoteDto>;
    Total?: number;
    TotalMatching?: number;
    PageSize?: number;
    From?: string;
    To?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    AsOf?: number;
    TimeZoneId?: string;
};


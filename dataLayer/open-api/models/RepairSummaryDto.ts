/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { RepairMonthDto } from './RepairMonthDto';
import type { RepairRowDto } from './RepairRowDto';
export type RepairSummaryDto = {
    PeriodLabel?: string | null;
    Rows?: Array<RepairRowDto> | null;
    Total?: RepairRowDto;
    Months?: Array<RepairMonthDto> | null;
};


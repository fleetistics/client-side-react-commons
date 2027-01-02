/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ActivityCountDto } from './ActivityCountDto';
export type ActivitySummaryDto = {
    Total: number;
    PreviousTotal?: number;
    HighPriority: number;
    ByType: Array<ActivityCountDto>;
    ByCreator: Array<ActivityCountDto>;
    ByCompany: Array<ActivityCountDto>;
};


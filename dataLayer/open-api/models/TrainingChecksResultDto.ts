/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingCheckDto } from './TrainingCheckDto';
export type TrainingChecksResultDto = {
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RanAt?: number;
    Passed?: number;
    Failed?: number;
    FileCount?: number;
    Checks?: Array<TrainingCheckDto>;
};


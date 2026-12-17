/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingMissedQuestionDto } from './TrainingMissedQuestionDto';
export type TrainingAttemptResultDto = {
    ScorePercent?: number;
    Passed?: boolean;
    PassPercent?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FinishedAt?: number;
    Missed?: Array<TrainingMissedQuestionDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TrainingAttemptSummaryDto = {
    Id?: number;
    CorrectCount?: number;
    TotalQuestions?: number;
    AnsweredSlides?: number;
    ScorePercent?: number;
    Passed?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FinishedAt?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TrainingPersonAttemptDto = {
    Id?: number;
    CourseId?: string;
    CourseTitle?: string;
    CourseVersion?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StartedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FinishedAt?: number;
    ScorePercent?: number;
    Passed?: boolean;
};


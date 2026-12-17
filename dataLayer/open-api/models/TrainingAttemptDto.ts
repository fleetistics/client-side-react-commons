/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingAttemptResultDto } from './TrainingAttemptResultDto';
import type { TrainingSlideDto } from './TrainingSlideDto';
export type TrainingAttemptDto = {
    Id?: number;
    CourseId?: string;
    CourseTitle?: string;
    CourseVersion?: number;
    Track?: string;
    PassPercent?: number;
    TotalQuestions?: number;
    CorrectCount?: number;
    ScorePercent?: number;
    Passed?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StartedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastActivityAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FinishedAt?: number;
    Outdated?: boolean;
    AnsweredSlides?: number;
    Slides?: Array<TrainingSlideDto>;
    Result?: TrainingAttemptResultDto;
};


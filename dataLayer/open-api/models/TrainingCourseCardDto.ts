/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TrainingCourseCardDto = {
    Id?: string;
    Track?: string;
    Title?: string;
    Summary?: string;
    Version?: number;
    Minutes?: number;
    PassPercent?: number;
    SlideCount?: number;
    QuestionCount?: number;
    Status?: string;
    BestScore?: number;
    UpdatedSincePassed?: boolean;
    ActiveAttemptId?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastActivityAt?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TrainingPersonCourseDto = {
    CourseId?: string;
    Title?: string;
    Track?: string;
    Version?: number;
    Status?: string;
    BestScore?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    PassedAt?: number;
    UpdatedSincePassed?: boolean;
    Attempts?: number;
};


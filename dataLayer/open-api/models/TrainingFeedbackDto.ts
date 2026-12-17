/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TrainingFeedbackDto = {
    Id?: number;
    CompanyId?: number;
    CompanyName?: string;
    UserId?: number;
    PersonName?: string;
    CourseId?: string;
    CourseTitle?: string;
    CourseVersion?: number;
    SlideId?: string;
    SlideTitle?: string;
    Kind?: string;
    Message?: string;
    Status?: string;
    AdminNote?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreatedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    UpdatedAt?: number;
    Version?: string;
};


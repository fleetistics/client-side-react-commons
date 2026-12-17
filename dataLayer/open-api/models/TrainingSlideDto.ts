/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingHighlightDto } from './TrainingHighlightDto';
import type { TrainingQuestionDto } from './TrainingQuestionDto';
export type TrainingSlideDto = {
    Id?: string;
    Title?: string;
    Route?: string;
    Highlights?: Array<TrainingHighlightDto>;
    Body?: Array<string>;
    Answered?: boolean;
    Questions?: Array<TrainingQuestionDto>;
};


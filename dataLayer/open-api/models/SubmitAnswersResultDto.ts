/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingAttemptResultDto } from './TrainingAttemptResultDto';
import type { TrainingAttemptSummaryDto } from './TrainingAttemptSummaryDto';
import type { TrainingGradedAnswerDto } from './TrainingGradedAnswerDto';
export type SubmitAnswersResultDto = {
    SlideId?: string;
    Results?: Array<TrainingGradedAnswerDto>;
    Attempt?: TrainingAttemptSummaryDto;
    Result?: TrainingAttemptResultDto;
};


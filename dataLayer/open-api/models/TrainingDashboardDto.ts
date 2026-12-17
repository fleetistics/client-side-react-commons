/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingCompletionDto } from './TrainingCompletionDto';
import type { TrainingCourseAnalyticsDto } from './TrainingCourseAnalyticsDto';
import type { TrainingDashboardFiltersDto } from './TrainingDashboardFiltersDto';
import type { TrainingHardQuestionDto } from './TrainingHardQuestionDto';
import type { TrainingKpisDto } from './TrainingKpisDto';
import type { TrainingOpenFeedbackDto } from './TrainingOpenFeedbackDto';
import type { TrainingPickerPersonDto } from './TrainingPickerPersonDto';
import type { TrainingScatterPointDto } from './TrainingScatterPointDto';
import type { TrainingTimelinePointDto } from './TrainingTimelinePointDto';
export type TrainingDashboardDto = {
    Filters?: TrainingDashboardFiltersDto;
    Weekly?: boolean;
    Kpis?: TrainingKpisDto;
    Timeline?: Array<TrainingTimelinePointDto>;
    Scatter?: Array<TrainingScatterPointDto>;
    PerCourse?: Array<TrainingCourseAnalyticsDto>;
    Hardest?: Array<TrainingHardQuestionDto>;
    People?: Array<TrainingPickerPersonDto>;
    RecentCompletions?: Array<TrainingCompletionDto>;
    OpenFeedback?: Array<TrainingOpenFeedbackDto>;
};


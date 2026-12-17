/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { TrainingPersonAttemptDto } from './TrainingPersonAttemptDto';
import type { TrainingPersonCourseDto } from './TrainingPersonCourseDto';
import type { TrainingPersonDto } from './TrainingPersonDto';
export type TrainingPersonRecordDto = {
    Person?: TrainingPersonDto;
    Courses?: Array<TrainingPersonCourseDto>;
    Attempts?: Array<TrainingPersonAttemptDto>;
};


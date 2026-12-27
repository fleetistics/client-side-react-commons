/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AssignmentPersonCourseDto } from './AssignmentPersonCourseDto';
export type AssignmentPersonDto = {
    UserId?: number;
    Name: string;
    Open?: number;
    Overdue?: number;
    Passed?: number;
    Courses: Array<AssignmentPersonCourseDto>;
};


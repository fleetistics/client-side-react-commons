/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyJobDto } from './CompanyJobDto';
export type CompanyScheduleDto = {
    Items: Array<CompanyJobDto>;
    Total: number;
    All: number;
    Overdue: number;
    Upcoming: number;
    Completed: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesActivityRowDto } from './SalesActivityRowDto';
import type { SalesOptionDto } from './SalesOptionDto';
export type SalesActivityPageDto = {
    Items: Array<SalesActivityRowDto>;
    Total?: number;
    PageSize?: number;
    Overdue?: number;
    DueToday?: number;
    Upcoming?: number;
    Users: Array<SalesOptionDto>;
};


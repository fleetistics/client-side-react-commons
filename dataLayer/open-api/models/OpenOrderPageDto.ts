/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OpenOrderRowDto } from './OpenOrderRowDto';
import type { TechnicianNameDto } from './TechnicianNameDto';
export type OpenOrderPageDto = {
    Items?: Array<OpenOrderRowDto> | null;
    TotalMatching?: number;
    PageSize?: number;
    Assignees?: Array<TechnicianNameDto> | null;
};


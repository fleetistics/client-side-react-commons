/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CitizenArea } from './CitizenArea';
import type { CitizenPublicCategoryDto } from './CitizenPublicCategoryDto';
export type CitizenPublicFormDto = {
    CompanyName: string;
    Title: string;
    Introduction?: string;
    Areas: Array<CitizenArea>;
    Categories: Array<CitizenPublicCategoryDto>;
};


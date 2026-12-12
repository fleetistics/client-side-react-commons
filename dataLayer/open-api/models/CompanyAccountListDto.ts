/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyAccountCountsDto } from './CompanyAccountCountsDto';
import type { CompanyAccountDto } from './CompanyAccountDto';
export type CompanyAccountListDto = {
    Items: Array<CompanyAccountDto>;
    TotalMatching: number;
    Page: number;
    PageSize: number;
    Counts: CompanyAccountCountsDto;
};


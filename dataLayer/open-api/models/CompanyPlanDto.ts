/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CompanyPlanOptionDto } from './CompanyPlanOptionDto';
export type CompanyPlanDto = {
    PackageName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FromDate?: number;
    ServiceKeys?: Array<string>;
    Packages: Array<CompanyPlanOptionDto>;
};


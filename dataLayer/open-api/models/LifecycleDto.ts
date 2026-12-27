/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { DashboardNamedDto } from './DashboardNamedDto';
import type { LifecycleAgeDto } from './LifecycleAgeDto';
export type LifecycleDto = {
    Assets?: number;
    AverageAgeYears?: number;
    UnknownAge?: number;
    WithTarget?: number;
    Due?: number;
    Soon?: number;
    Ages?: Array<LifecycleAgeDto>;
    ShareUsed?: Array<DashboardNamedDto>;
    ShareUnknown?: number;
};


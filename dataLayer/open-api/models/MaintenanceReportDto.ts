/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { MaintenanceFiguresDto } from './MaintenanceFiguresDto';
import type { MaintenanceMonthDto } from './MaintenanceMonthDto';
export type MaintenanceReportDto = {
    Current: MaintenanceFiguresDto;
    Previous: MaintenanceFiguresDto;
    Trend: Array<MaintenanceMonthDto>;
};


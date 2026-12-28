/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OwnershipRowDto } from './OwnershipRowDto';
export type OwnershipReportDto = {
    Rows?: Array<OwnershipRowDto>;
    Purchase?: number;
    Maintenance?: number;
    Total?: number;
    CostPerKm?: number;
    CostPerHour?: number;
    AssetsWithoutPrice?: number;
    AssetsWithoutMaintenance?: number;
    AssetsWithoutDistance?: number;
    AssetsWithoutHours?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OwnershipRowDto } from './OwnershipRowDto';
export type OwnershipReportDto = {
    Rows?: Array<OwnershipRowDto> | null;
    Purchase?: number | null;
    Maintenance?: number | null;
    Total?: number | null;
    CostPerKm?: number | null;
    CostPerHour?: number | null;
    AssetsWithoutPrice?: number;
    AssetsWithoutMaintenance?: number;
    AssetsWithoutDistance?: number;
    AssetsWithoutHours?: number;
};


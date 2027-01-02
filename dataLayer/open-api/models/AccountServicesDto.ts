/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { AccountPackageOptionDto } from './AccountPackageOptionDto';
import type { AccountServiceDto } from './AccountServiceDto';
export type AccountServicesDto = {
    CompanyId?: number;
    Name: string;
    Version?: number;
    PackageId?: number;
    PackageName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    FromDate?: number;
    PackageMonthly?: number;
    Packages: Array<AccountPackageOptionDto>;
    Services: Array<AccountServiceDto>;
};


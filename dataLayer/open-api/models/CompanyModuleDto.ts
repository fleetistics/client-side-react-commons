/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ServicePackageOfferDto } from './ServicePackageOfferDto';
import type { ServiceTierDto } from './ServiceTierDto';
export type CompanyModuleDto = {
    Key: string;
    IsOn?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ChangedDate?: number;
    ChangedByName?: string;
    ChangedIsOn?: boolean;
    IsAvailable?: boolean;
    Basis?: string;
    PackageName?: string;
    IsPriced?: boolean;
    SellerName?: string;
    ProductName?: string;
    Price?: number;
    Unit?: string;
    Tiers?: Array<ServiceTierDto>;
    IncludedIn?: Array<ServicePackageOfferDto>;
    CanStartTrial?: boolean;
    TrialLastDay?: string;
    TrialEnded?: boolean;
    CanRequest?: boolean;
    ContactSeller?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RequestedAt?: number;
    IsPaid?: boolean;
    PaidMonthly?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StopAskedAt?: number;
};


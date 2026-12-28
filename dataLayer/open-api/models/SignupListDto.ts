/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SignupRowDto } from './SignupRowDto';
export type SignupListDto = {
    Items?: Array<SignupRowDto>;
    TotalMatching?: number;
    PageSize?: number;
    Total?: number;
    Awaiting?: number;
    Flagged?: number;
    Approved?: number;
    Blocked?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    StartDate?: number;
    AccessTokenMinutes?: number;
};


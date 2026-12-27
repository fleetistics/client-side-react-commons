/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type AccountSessionDto = {
    Id?: number;
    Name: string;
    Device: string;
    ClientIp?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedInDate?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastUsedDate?: number;
    IsCurrent?: boolean;
    CanSignOut?: boolean;
};


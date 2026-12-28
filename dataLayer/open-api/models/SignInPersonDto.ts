/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignInPersonDto = {
    Id?: number;
    Name?: string;
    Email?: string;
    Role?: string;
    TwoFactor: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RequiredFrom?: number;
    EmailConfirmed?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastSignIn?: number;
};


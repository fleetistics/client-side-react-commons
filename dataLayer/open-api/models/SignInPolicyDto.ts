/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignInPolicyDto = {
    Version?: string;
    HasOwnSettings?: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RequiredSince?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    GraceEnds?: number;
    ServerTwoFactorEnabled?: boolean;
    CallerEmailConfirmed?: boolean;
    CallerMaskedEmail?: string;
    CallerHasOwnTwoFactor?: boolean;
    People?: number;
    PeopleReady?: number;
    PeopleToConfirm?: number;
    WithoutAddressCount?: number;
    WithoutAddressNames?: Array<string>;
    MinLength: number;
    RequireUpperAndLowerCase: boolean;
    RequireNumber: boolean;
    RequireSymbol: boolean;
    HistoryCount: number;
    TwoFactorRequired: boolean;
    GracePeriodDays: number;
    RememberDeviceDays: number;
};


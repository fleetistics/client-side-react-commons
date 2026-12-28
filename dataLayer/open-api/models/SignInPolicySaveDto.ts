/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignInPolicySaveDto = {
    Version?: string;
    MinLength: number;
    RequireUpperAndLowerCase: boolean;
    RequireNumber: boolean;
    RequireSymbol: boolean;
    HistoryCount: number;
    TwoFactorRequired: boolean;
    GracePeriodDays: number;
    RememberDeviceDays: number;
};


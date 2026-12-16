/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { UserSessionInfoDto } from './UserSessionInfoDto';
export type MfaLoginResponseData = {
    TrustedDeviceToken?: string;
    SessionSign?: string;
    RotationCounter?: number;
    SessionKey?: string;
    AccessToken: string;
    UserSessionInfo?: UserSessionInfoDto;
};


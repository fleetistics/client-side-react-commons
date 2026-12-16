/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ClientSideInfo } from './ClientSideInfo';
export type LoginRequestData = {
    UserName: string;
    Password: string;
    RememberMe?: boolean;
    ClientSideInfo?: ClientSideInfo;
    GpsDeviceSerial?: string;
    PkceChallenge?: string;
    TrustedDeviceToken?: string;
};


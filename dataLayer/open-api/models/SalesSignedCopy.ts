/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSnapshot } from './SalesSnapshot';
export type SalesSignedCopy = {
    Quote: SalesSnapshot;
    Agreement: string;
    SignerName: string;
    UserId: number;
    UserName: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedAt: number;
    IpAddress: string;
};


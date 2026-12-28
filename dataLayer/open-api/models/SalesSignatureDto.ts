/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSignedCopy } from './SalesSignedCopy';
export type SalesSignatureDto = {
    SignerName: string;
    UserName: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedAt: number;
    IpAddress?: string;
    Sha256: string;
    Copy: SalesSignedCopy;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSignPayment } from './SalesSignPayment';
import type { SalesSignStep } from './SalesSignStep';
import type { SalesSiteDto } from './SalesSiteDto';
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
    ConsentText?: string;
    SignerTitle?: string;
    UserAgent?: string;
    TimeZone?: string;
    Screen?: string;
    Steps?: Array<SalesSignStep>;
    Site?: SalesSiteDto;
    Payment?: SalesSignPayment;
};


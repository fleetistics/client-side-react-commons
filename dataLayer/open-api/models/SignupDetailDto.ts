/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SignupEventDto } from './SignupEventDto';
import type { SignupRowDto } from './SignupRowDto';
export type SignupDetailDto = {
    CanAllowPurchaseOrders?: boolean;
    Entry?: SignupRowDto;
    Email?: string;
    Reason?: string;
    DecidedByName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    DecidedAt?: number;
    History?: Array<SignupEventDto>;
    OpenSessions?: number;
    UnendableSessions?: number;
    CanEndSessions?: boolean;
    AccessTokenMinutes?: number;
};


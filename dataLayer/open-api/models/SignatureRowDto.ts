/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignatureRowDto = {
    Kind?: string;
    Id?: number;
    Number?: string;
    Name?: string;
    TypeId?: number;
    SignerName?: string;
    SignerDetail?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SentAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedAt?: number;
    StatusId?: number;
    CanSign?: boolean;
    CanRemind?: boolean;
    CanWithdraw?: boolean;
    CanOpenFile?: boolean;
    CanOpenRecord?: boolean;
    QuoteSide?: string;
};


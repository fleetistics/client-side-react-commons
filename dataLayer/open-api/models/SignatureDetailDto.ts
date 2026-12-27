/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignatureDetailDto = {
    Id?: number;
    Number?: string;
    Name?: string;
    TypeId?: number;
    Note?: string;
    StatusId?: number;
    SenderCompany?: string;
    SenderName?: string;
    SignerName?: string;
    SignerDetail?: string;
    SizeBytes?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SentAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    OpenedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    DeclineReason?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    LastReminderAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    NextReminderAt?: number;
    IsSigner?: boolean;
    CanSign?: boolean;
    CanRemind?: boolean;
    CanWithdraw?: boolean;
    CanOpenFile?: boolean;
    CanOpenRecord?: boolean;
    ConsentText?: string;
};


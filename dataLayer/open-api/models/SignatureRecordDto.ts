/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SignatureRecordDto = {
    Number?: string;
    Name?: string;
    Type?: string;
    Note?: string;
    SenderCompany?: string;
    SenderName?: string;
    SignerCompany?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SentAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    OpenedAt?: number;
    FileSha256?: string;
    SizeBytes?: number;
    ConsentText?: string;
    SignerName?: string;
    UserName?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SignedAt?: number;
    IpAddress?: string;
    RecordSha256?: string;
};


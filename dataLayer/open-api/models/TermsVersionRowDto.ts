/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type TermsVersionRowDto = {
    Id: number;
    Title: string;
    Version: string;
    Note?: string;
    SourceId: number;
    SizeBytes: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    AuthorName?: string;
    IsCurrent: boolean;
    OrdersSigned: number;
};


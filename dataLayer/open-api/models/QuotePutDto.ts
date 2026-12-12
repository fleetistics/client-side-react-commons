/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuoteLineInDto } from './QuoteLineInDto';
export type QuotePutDto = {
    Version?: number;
    BuyerContactUserId?: number;
    IssueDate?: string;
    ExpiryDate?: string;
    Lines?: Array<QuoteLineInDto>;
    CustomerNotes?: string;
    InternalNotes?: string;
    Send?: boolean;
};


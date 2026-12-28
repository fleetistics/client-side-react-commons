/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobQuoteLineInDto } from './JobQuoteLineInDto';
export type UpdateJobQuoteDto = {
    Version?: number;
    ContactUserId?: number;
    JobId?: number;
    Title?: string;
    Item?: string;
    ExpiryDate?: string;
    CustomerNotes?: string;
    InternalNotes?: string;
    Lines?: Array<JobQuoteLineInDto>;
};


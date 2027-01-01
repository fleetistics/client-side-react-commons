/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobQuoteLineInDto } from './JobQuoteLineInDto';
export type UpdateSalesQuoteDto = {
    Version?: number;
    CompanyId?: number;
    ContactUserId?: number;
    OwnerUserId?: number;
    OpportunityId?: number;
    ExpiryDate?: string;
    CustomerNotes?: string;
    InternalNotes?: string;
    Lines?: Array<JobQuoteLineInDto>;
};


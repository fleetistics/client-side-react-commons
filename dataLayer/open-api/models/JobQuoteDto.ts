/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobHistoryDto } from './JobHistoryDto';
import type { JobQuoteLineDto } from './JobQuoteLineDto';
export type JobQuoteDto = {
    Id?: number;
    Number?: string;
    StatusId?: number;
    IsExpired?: boolean;
    Title?: string;
    Item?: string;
    ContactUserId?: number;
    ContactName?: string;
    CompanyName?: string;
    Phone?: string;
    Email?: string;
    JobId?: number;
    JobNumber?: number;
    JobTitle?: string;
    JobStepId?: number;
    JobHasLines?: boolean;
    RequestId?: number;
    RequestNumber?: number;
    IssueDate?: string;
    ExpiryDate?: string;
    Today?: string;
    SellerName?: string;
    TaxRate?: number;
    TaxLater?: boolean;
    Subtotal?: number;
    TaxAmount?: number;
    Total?: number;
    CustomerNotes?: string;
    InternalNotes?: string;
    Lines: Array<JobQuoteLineDto>;
    History: Array<JobHistoryDto>;
    Version?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { JobHistoryDto } from './JobHistoryDto';
import type { JobQuoteLineDto } from './JobQuoteLineDto';
export type SalesQuoteDto = {
    Id?: number;
    Number?: string;
    StatusId?: number;
    IsExpired?: boolean;
    CompanyId?: number;
    CompanyName?: string;
    ContactUserId?: number;
    ContactName?: string;
    Phone?: string;
    Email?: string;
    OwnerUserId?: number;
    OwnerName?: string;
    OpportunityId?: number;
    OpportunityName?: string;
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
    InvoiceId?: number;
    InvoiceNumber?: string;
    InvoiceDraftReason?: string;
    TaxAtAccept?: boolean;
    Version?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesLineDto } from './SalesLineDto';
import type { SalesOrderDto } from './SalesOrderDto';
import type { SalesRevisionDto } from './SalesRevisionDto';
import type { SalesSignatureDto } from './SalesSignatureDto';
export type SalesDetailDto = {
    Id: number;
    Number: string;
    State: string;
    IsExpired: boolean;
    Version: number;
    RevisionNo: number;
    BuyerCompanyId: number;
    AccountName: string;
    AccountNumber: string;
    BuyerContactUserId: number;
    ContactName: string;
    ContactEmail?: string;
    IssueDate: string;
    ExpiryDate: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
    CreatedByName: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    SentAt?: number;
    EmailedTo?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    CloseReason?: string;
    IsWithdrawn: boolean;
    Lines: Array<SalesLineDto>;
    Subtotal: number;
    TaxRate: number;
    TaxLater?: boolean;
    TaxAmount: number;
    Total: number;
    Credit: number;
    Due: number;
    RecurringMonthly: number;
    PaymentMethods?: Array<number>;
    AccessFeeNote?: string;
    PaymentTermId: number;
    PaymentTerm: string;
    ShipToAddress?: string;
    CustomerNotes?: string;
    InternalNotes?: string;
    PromotionCode?: string;
    TermsVersionId?: number;
    TermsTitle?: string;
    TermsVersion?: string;
    Revisions: Array<SalesRevisionDto>;
    Signature?: SalesSignatureDto;
    Order?: SalesOrderDto;
};


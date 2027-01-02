/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesSnapshotLine } from './SalesSnapshotLine';
export type SalesSnapshot = {
    Number: string;
    RevisionNo: number;
    SellerName: string;
    BuyerCompanyName: string;
    ContactName: string;
    Lines: Array<SalesSnapshotLine>;
    Subtotal: number;
    TaxRate: number;
    TaxAmount: number;
    Total: number;
    Credit: number;
    Due: number;
    RecurringMonthly: number;
    PaymentTerm: string;
    ShipToAddress: string;
    CustomerNotes: string;
    IssueDate: string;
    ExpiryDate: string;
    PromotionCode: string;
    TermsVersionId: number;
    TermsTitle: string;
    TermsVersion: string;
    TermsSha256: string;
    AccessFeeNote?: string;
    TaxLater?: boolean;
};


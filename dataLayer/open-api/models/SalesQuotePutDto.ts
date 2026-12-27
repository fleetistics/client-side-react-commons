/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesLineInDto } from './SalesLineInDto';
export type SalesQuotePutDto = {
    Version?: number;
    BuyerCompanyId?: number;
    BuyerContactUserId?: number;
    Lines?: Array<SalesLineInDto>;
    PromotionCode?: string;
    CreditAmount?: number;
    TermsVersionId?: number;
    PaymentTermId?: number;
    ShipToAddress?: string;
    ExpiryDate?: string;
    CustomerNotes?: string;
    InternalNotes?: string;
};


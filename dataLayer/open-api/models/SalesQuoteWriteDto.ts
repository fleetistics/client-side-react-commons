/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesLineInDto } from './SalesLineInDto';
export type SalesQuoteWriteDto = {
    RequestId?: number;
    BuyerCompanyId?: number;
    BuyerContactUserId?: number;
    Lines?: Array<SalesLineInDto>;
    PromotionCode?: string;
    UseCredit?: boolean;
    TermsVersionId?: number;
    PaymentTermId?: number;
    ShipToAddress?: string;
    ExpiryDate?: string;
    CustomerNotes?: string;
    InternalNotes?: string;
    PaymentMethods?: Array<number>;
};


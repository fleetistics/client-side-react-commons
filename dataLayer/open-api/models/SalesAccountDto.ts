/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesContactDto } from './SalesContactDto';
export type SalesAccountDto = {
    CompanyId: number;
    Name: string;
    AccountNumber: string;
    TaxExempt: boolean;
    DiscountPercent: number;
    PaymentTermId: number;
    Contacts: Array<SalesContactDto>;
    PurchaseOrdersAllowed?: boolean;
};


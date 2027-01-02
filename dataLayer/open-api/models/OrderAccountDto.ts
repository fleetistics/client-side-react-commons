/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderContactDto } from './OrderContactDto';
export type OrderAccountDto = {
    CompanyId: number;
    Name: string;
    AccountNumber: string;
    City?: string;
    TaxExempt: boolean;
    DiscountPercent: number;
    PaymentTermId: number;
    PurchaseOrdersAllowed?: boolean;
    Contacts: Array<OrderContactDto>;
};


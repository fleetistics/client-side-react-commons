/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { BuyerContactFieldsDto } from './BuyerContactFieldsDto';
import type { OrderLookupItemDto } from './OrderLookupItemDto';
export type AccountBillingSettingsDto = {
    CompanyId: number;
    Name: string;
    TaxExempt: boolean;
    DiscountPercent: number;
    PaymentTermId: number;
    PaymentTerms: Array<OrderLookupItemDto>;
    Version: number;
    BillingContact?: BuyerContactFieldsDto;
};


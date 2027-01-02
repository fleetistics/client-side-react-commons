/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderLookupItemDto } from './OrderLookupItemDto';
import type { OrderStockDto } from './OrderStockDto';
export type OrderSettingsDto = {
    TaxRate: number;
    TaxLater?: boolean;
    TaxRateIsSet: boolean;
    Today: string;
    TimeZoneId: string;
    ShippingMethods: Array<OrderLookupItemDto>;
    PaymentTerms: Array<OrderLookupItemDto>;
    Stock: Array<OrderStockDto>;
};


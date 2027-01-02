/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { InvoiceTaxPreviewLineDto } from './InvoiceTaxPreviewLineDto';
export type InvoiceTaxPreviewDto = {
    BuyerCompanyId?: number;
    DiscountPercent?: number;
    ShippingCost?: number;
    Lines: Array<InvoiceTaxPreviewLineDto>;
};


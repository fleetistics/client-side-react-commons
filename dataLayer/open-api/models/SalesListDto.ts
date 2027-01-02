/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesFiguresDto } from './SalesFiguresDto';
import type { SalesPaymentTermDto } from './SalesPaymentTermDto';
import type { SalesRowDto } from './SalesRowDto';
export type SalesListDto = {
    Items: Array<SalesRowDto>;
    Figures: SalesFiguresDto;
    Today: string;
    TimeZoneId: string;
    TaxRate: number;
    TaxLater?: boolean;
    TaxRateIsSet: boolean;
    PaymentTerms: Array<SalesPaymentTermDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { StatementAgingDto } from './StatementAgingDto';
import type { StatementLineDto } from './StatementLineDto';
export type StatementDto = {
    SellerCompanyId: number;
    BuyerCompanyId: number;
    BuyerName: string;
    AccountNumber: string;
    SellerName: string;
    PaymentTermName: string;
    Month: string;
    PeriodStart: string;
    PeriodEnd: string;
    AsOf: string;
    Opening: number;
    Charges: number;
    Credits: number;
    Closing: number;
    NextDueDate?: string;
    Lines: Array<StatementLineDto>;
    Aging: StatementAgingDto;
};


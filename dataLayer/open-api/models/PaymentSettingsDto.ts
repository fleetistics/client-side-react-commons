/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentLogDto } from './PaymentLogDto';
export type PaymentSettingsDto = {
    CompanyId: number;
    Name: string;
    PurchaseOrdersAllowed: boolean;
    FeeEnabled: boolean;
    FeeRate: number;
    FeeStartMonth?: string;
    CurrentMonth: string;
    CanChangeStart: boolean;
    Version: number;
    Log: Array<PaymentLogDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseNextLineDto } from './PurchaseNextLineDto';
export type PurchaseNextInvoiceDto = {
    Month: string;
    IsCurrentMonth: boolean;
    Amount: number;
    InvoiceCount: number;
    Lines: Array<PurchaseNextLineDto>;
};


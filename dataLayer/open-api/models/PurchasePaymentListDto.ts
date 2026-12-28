/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseAccountPaymentDto } from './PurchaseAccountPaymentDto';
export type PurchasePaymentListDto = {
    Items: Array<PurchaseAccountPaymentDto>;
    TotalMatching: number;
    Page: number;
    PageSize: number;
    Received: number;
    Years: Array<number>;
};


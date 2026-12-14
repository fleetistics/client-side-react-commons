/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseChargeDto } from './PurchaseChargeDto';
export type PurchaseSubscriptionDto = {
    SellerCompanyId: number;
    SellerName: string;
    MonthlyTotal: number;
    Licenses: number;
    ActiveCount: number;
    Charges: Array<PurchaseChargeDto>;
};


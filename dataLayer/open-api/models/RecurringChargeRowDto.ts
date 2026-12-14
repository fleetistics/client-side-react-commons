/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type RecurringChargeRowDto = {
    Id: number;
    BuyerCompanyId: number;
    BuyerName: string;
    OrderId: number;
    OrderNumber: string;
    Sku: string;
    Name: string;
    Quantity: number;
    Unit: string;
    Period: string;
    Amount: number;
    MonthlyAmount: number;
    StartMonth: string;
    NextBill?: string;
    IsActive: boolean;
    StoppedFrom?: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type InvoicePaymentDto = {
    Id: number;
    Number: string;
    Amount: number;
    PaymentDate: string;
    MethodId: number;
    MethodName: string;
    Reference?: string;
    Note?: string;
    IsVoid: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    VoidedAt?: number;
    VoidReason?: string;
    CreatedByName: string;
};


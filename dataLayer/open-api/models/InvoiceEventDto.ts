/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type InvoiceEventDto = {
    Id: number;
    TypeId: number;
    TypeName: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    At: number;
    UserName: string;
    Amount?: number;
    PaymentNumber?: string;
    Note?: string;
};


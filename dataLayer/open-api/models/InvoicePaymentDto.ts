/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentDetailsDto } from './PaymentDetailsDto';
export type InvoicePaymentDto = {
    Id: number;
    Number: string;
    Amount: number;
    PaymentDate: string;
    MethodId: number;
    MethodName: string;
    Reference?: string;
    Note?: string;
    Details?: PaymentDetailsDto;
    IsVoid: boolean;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    VoidedAt?: number;
    VoidReason?: string;
    CreatedByName: string;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PaymentDetailsDto } from './PaymentDetailsDto';
export type PaymentCreateDto = {
    Amount?: number;
    PaymentDate?: string;
    MethodId?: number;
    Reference?: string;
    Note?: string;
    Details?: PaymentDetailsDto;
};


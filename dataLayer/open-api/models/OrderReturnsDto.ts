/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReturnDto } from './ReturnDto';
import type { ReturnOptionDto } from './ReturnOptionDto';
import type { ReturnPolicyDto } from './ReturnPolicyDto';
export type OrderReturnsDto = {
    Today: string;
    SellerName: string;
    Policy: ReturnPolicyDto;
    Returns: Array<ReturnDto>;
    Options: Array<ReturnOptionDto>;
    DefaultSendTo?: string;
};


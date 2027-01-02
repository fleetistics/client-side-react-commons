/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReturnKindDto } from './ReturnKindDto';
export type ReturnOptionDto = {
    LineId: number;
    ShipmentItemId?: number;
    Name: string;
    Sku: string;
    DeliveredDate: string;
    Left: number;
    Fees: Array<number>;
    Kinds: Array<ReturnKindDto>;
};


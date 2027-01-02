/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReturnStockItemDto } from './ReturnStockItemDto';
export type ReturnSettlementDto = {
    Blocked?: string;
    NothingBilled: boolean;
    Value: number;
    Fee: number;
    TakenOff: number;
    CoveredByWriteOff: number;
    Rest: number;
    MaxRefund: number;
    StockItems: Array<ReturnStockItemDto>;
    PlanNote?: string;
};


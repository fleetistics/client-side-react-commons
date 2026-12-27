/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { SalesOrderLineDto } from './SalesOrderLineDto';
export type SalesOrderDto = {
    Id: number;
    Number: string;
    StatusId: number;
    Version: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    CancelReason?: string;
    Lines: Array<SalesOrderLineDto>;
    InvoiceId?: number;
    InvoiceNumber?: string;
    InvoiceStatusId?: number;
};


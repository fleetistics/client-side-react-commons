/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderLineInDto } from './OrderLineInDto';
export type OrderCreateDto = {
    BuyerCompanyId?: number;
    BuyerContactUserId?: number;
    Lines?: Array<OrderLineInDto>;
    ShippingMethodId?: number;
    ShippingCost?: number;
    ShipToAddress?: string;
    CustomerNotes?: string;
    AsDraft?: boolean;
    PurchaseOrderNumber?: string;
};


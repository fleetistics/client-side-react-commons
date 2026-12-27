/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { VendorOrderEventDto } from './VendorOrderEventDto';
import type { VendorOrderLineDto } from './VendorOrderLineDto';
import type { VendorOrderReceiptDto } from './VendorOrderReceiptDto';
export type VendorOrderDto = {
    Id?: number;
    Number?: string;
    CompanyName?: string;
    VendorCompanyId?: number;
    VendorName?: string;
    OrderDate?: string;
    DeliveryDate?: string;
    ShipTo?: string;
    ShippingMethodId?: number;
    ShippingMethodName?: string;
    PaymentTermId?: number;
    PaymentTermName?: string;
    RequestedByUserId?: number;
    RequestedByName?: string;
    OrgUnitId?: number;
    OrgUnitName?: string;
    Subtotal?: number;
    ShippingCost?: number;
    TaxAmount?: number;
    Total?: number;
    Note?: string;
    StatusId?: number;
    ClosedShort?: boolean;
    Version?: number;
    Lines: Array<VendorOrderLineDto>;
    Receipts: Array<VendorOrderReceiptDto>;
    History: Array<VendorOrderEventDto>;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { VendorOrderLineWriteDto } from './VendorOrderLineWriteDto';
export type UpdateVendorOrderDto = {
    Version?: number;
    VendorCompanyId?: number;
    OrderDate?: string;
    DeliveryDate?: string;
    ShipTo?: string;
    ShippingMethodId?: number;
    PaymentTermId?: number;
    RequestedByUserId?: number;
    OrgUnitId?: number;
    ShippingCost?: number;
    TaxAmount?: number;
    Note?: string;
    Lines?: Array<VendorOrderLineWriteDto>;
    Total?: number;
    Issue?: boolean;
};


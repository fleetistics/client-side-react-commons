/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type SalesOrderLineDto = {
    LineId: number;
    Name: string;
    Sku: string;
    PartNumber?: string;
    Unit: string;
    CategoryId: number;
    Quantity: number;
    UnitPrice: number;
    LineAmount: number;
    IsRecurring: boolean;
    DeliveryId?: number;
    StartDays: number;
    ShippedDate?: string;
    Carrier?: string;
    TrackingNumber?: string;
    DeliveredDate?: string;
    DoneDate?: string;
    BillingEnabledDate?: string;
    BillingStartDate?: string;
    StartMonth?: string;
    FirstDaysBilled?: boolean;
    StoppedFrom?: string;
};


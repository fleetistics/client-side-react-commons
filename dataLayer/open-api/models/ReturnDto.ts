/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { ReturnEventDto } from './ReturnEventDto';
export type ReturnDto = {
    Id: number;
    Number: string;
    OrderId: number;
    OrderNumber: string;
    QuoteId?: number;
    AccountName: string;
    LineId: number;
    ShipmentItemId?: number;
    Name: string;
    Sku: string;
    Quantity: number;
    KindId: number;
    ResolutionId: number;
    StatusId: number;
    State: string;
    IsLate: boolean;
    Actions: Array<string>;
    Version: number;
    DeliveredDate: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    RequestedAt: number;
    Serials?: string;
    Reason: string;
    FeePercent: number;
    FeeAmount: number;
    FinalFeeAmount?: number;
    SendTo?: string;
    SendBy?: string;
    ReplacementFirst: boolean;
    SellerPaysShipping: boolean;
    Carrier?: string;
    TrackingNumber?: string;
    ReceivedDate?: string;
    ConditionId?: number;
    CloseNote?: string;
    ReplacementShippedDate?: string;
    ReplacementCarrier?: string;
    ReplacementTracking?: string;
    ReplacementSerials?: string;
    TakenOffAmount: number;
    CreditedAmount: number;
    RefundAmount: number;
    ExceptionReason?: string;
    FeeReason?: string;
    ReceiveNote?: string;
    PlanNote?: string;
    History: Array<ReturnEventDto>;
};


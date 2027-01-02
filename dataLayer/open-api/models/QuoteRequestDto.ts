/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuoteRequestItemDto } from './QuoteRequestItemDto';
export type QuoteRequestDto = {
    Id: number;
    Version: number;
    State: string;
    SellerCompanyId: number;
    SellerName: string;
    BuyerCompanyId: number;
    AccountName: string;
    RequestedByName: string;
    Need: string;
    Vehicles?: number;
    NeededBy?: string;
    SourceOrderNumber?: string;
    Items: Array<QuoteRequestItemDto>;
    QuoteId?: number;
    QuoteNumber?: string;
    CloseNote?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    CreationDate: number;
};


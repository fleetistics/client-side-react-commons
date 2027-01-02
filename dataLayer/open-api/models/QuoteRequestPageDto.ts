/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { QuickOrderSellerDto } from './QuickOrderSellerDto';
import type { QuoteRequestDto } from './QuoteRequestDto';
export type QuoteRequestPageDto = {
    SellerCompanyId: number;
    SellerName: string;
    Sellers: Array<QuickOrderSellerDto>;
    Today: string;
    Items: Array<QuoteRequestDto>;
};


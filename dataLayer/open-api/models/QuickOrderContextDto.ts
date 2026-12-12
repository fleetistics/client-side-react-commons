/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { OrderLookupItemDto } from './OrderLookupItemDto';
import type { QuickOrderContactDto } from './QuickOrderContactDto';
import type { QuickOrderProductDto } from './QuickOrderProductDto';
import type { QuickOrderSellerDto } from './QuickOrderSellerDto';
export type QuickOrderContextDto = {
    SellerCompanyId: number;
    SellerName: string;
    Sellers: Array<QuickOrderSellerDto>;
    Contact: QuickOrderContactDto;
    Categories: Array<OrderLookupItemDto>;
    PricingUnits: Array<OrderLookupItemDto>;
    Products: Array<QuickOrderProductDto>;
};


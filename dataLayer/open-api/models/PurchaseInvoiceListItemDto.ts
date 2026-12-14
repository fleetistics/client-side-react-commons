/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type PurchaseInvoiceListItemDto = {
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    SourceKind: string;
    SourceOrderId?: number;
    SourceOrderNumber?: string;
    BilledMonth?: string;
    IssueDate: string;
    DueDate: string;
    Total: number;
    Balance: number;
    DaysPastDue?: number;
};


/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { PurchaseInvoiceListItemDto } from './PurchaseInvoiceListItemDto';
import type { PurchaseItemDto } from './PurchaseItemDto';
import type { PurchaseOrderLineDto } from './PurchaseOrderLineDto';
import type { SalesSiteDto } from './SalesSiteDto';
import type { ShipmentDto } from './ShipmentDto';
export type PurchaseOrderDto = {
    PurchaseOrderNumber?: string;
    PreferredPaymentMethod?: string;
    Shipments?: Array<ShipmentDto>;
    Site?: SalesSiteDto;
    SiteMode?: string;
    BuyerContactName?: string;
    BuyerContactEmail?: string;
    TaxRate: number;
    TaxLater?: boolean;
    Subtotal: number;
    DiscountPercent: number;
    DiscountAmount: number;
    ShippingMethodName?: string;
    ShippingCost: number;
    ShipToAddress?: string;
    TaxAmount: number;
    PaymentTermName: string;
    CustomerNotes?: string;
    /**
     * Unix timestamp (seconds since epoch, UTC)
     */
    ClosedAt?: number;
    Lines: Array<PurchaseOrderLineDto>;
    Today: string;
    Invoices: Array<PurchaseInvoiceListItemDto>;
    Id: number;
    Number: string;
    SellerCompanyId: number;
    SellerName: string;
    ShownStatus: string;
    IssueDate: string;
    SourceQuoteId: number;
    SourceQuoteNumber: string;
    Total: number;
    RecurringMonthly: number;
    InvoiceId?: number;
    InvoiceNumber?: string;
    IsSalesOrder: boolean;
    Items: Array<PurchaseItemDto>;
    Stage?: string;
};


import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { PurchaseSellerDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseSellerDto';
import type { PurchaseContextDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseContextDto';
import type { PurchaseLineDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseLineDto';
import type { PurchaseOrderLineDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOrderLineDto';
import type { PurchaseItemDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseItemDto';
import type { PurchaseQuoteListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseQuoteListItemDto';
import type { PurchaseQuoteSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseQuoteSummaryDto';
import type { PurchaseQuoteListDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseQuoteListDto';
import type { PurchaseQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseQuoteDto';
import type { PurchaseOrderListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOrderListItemDto';
import type { PurchaseOrderSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOrderSummaryDto';
import type { PurchaseOrderListDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOrderListDto';
import type { PurchaseOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOrderDto';
import type { PurchaseInvoiceListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseInvoiceListItemDto';
import type { PurchaseInvoiceSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseInvoiceSummaryDto';
import type { PurchaseInvoiceListDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseInvoiceListDto';
import type { PurchasePaymentDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchasePaymentDto';
import type { PurchaseInvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseInvoiceDto';
import type { PurchaseChargeDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseChargeDto';
import type { PurchaseSubscriptionDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseSubscriptionDto';
import type { StatementDto } from '@/client-side.Commons/dataLayer/open-api/models/StatementDto';
import type { BuyerContactDto } from '@/client-side.Commons/dataLayer/open-api/models/BuyerContactDto';
import type { BuyerContactPutDto } from '@/client-side.Commons/dataLayer/open-api/models/BuyerContactPutDto';
import type { PurchaseLastPaymentDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseLastPaymentDto';
import type { PurchaseAccountDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseAccountDto';
import type { PurchaseAccountPaymentDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseAccountPaymentDto';
import type { PurchaseNextInvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseNextInvoiceDto';
import type { PurchaseNextLineDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseNextLineDto';
import type { PurchaseOpenInvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchaseOpenInvoiceDto';
import type { PurchasePaymentListDto } from '@/client-side.Commons/dataLayer/open-api/models/PurchasePaymentListDto';

// api-server's PurchasesController and BuyerContactController (/api/billing/purchases): the buyer's view of the account page, quotes, orders, invoices, payments, the statement and the subscription (recurring charges). Read only except the company's own billing contact
// (400 ValidationFailed, 409 BillingContactChanged); no Idempotency-Key. Any member of the buyer company may call; every route is scoped to the caller's company as the buyer. The DTOs hold what the print view shows, nothing internal.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (list: Status, Source, Sort, Page, PageSize, Search; statement: Month), NoCompany (statement, subscription);
//   404 QuoteNotFound, OrderNotFound, InvoiceNotFound (also another buyer's document, a draft and a never-issued invoice), SellerNotFound (account, payments, statement, subscription: the caller is not in that seller's book).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/purchases';

// The tags are the ones the seller pages use, on purpose: a buyer that is also a seller refreshes after its own writes. A Quick Order creates a quote, so the quote list also listens to {Orders, QUICK}.
const QUOTES_TAG = { type: 'Quotes', id: 'LIST' } as const;
const ORDERS_TAG = { type: 'Orders', id: 'LIST' } as const;
const QUICK_TAG = { type: 'Orders', id: 'QUICK' } as const;
const INVOICES_TAG = { type: 'Invoices', id: 'LIST' } as const;
const CONTEXT_TAG = { type: 'Invoices', id: 'CONTEXT' } as const;
const STATEMENT_TAG = { type: 'Invoices', id: 'STATEMENT' } as const;
const CHARGES_TAG = { type: 'Invoices', id: 'CHARGES' } as const;

export type {
  PurchaseSellerDto, PurchaseContextDto, PurchaseLineDto, PurchaseOrderLineDto, PurchaseItemDto, PurchaseQuoteListItemDto, PurchaseQuoteSummaryDto, PurchaseQuoteListDto, PurchaseQuoteDto, PurchaseOrderListItemDto, PurchaseOrderSummaryDto, PurchaseOrderListDto, PurchaseOrderDto, PurchaseInvoiceListItemDto, PurchaseInvoiceSummaryDto, PurchaseInvoiceListDto, PurchasePaymentDto, PurchaseInvoiceDto, PurchaseChargeDto, PurchaseSubscriptionDto, StatementDto,
  PurchaseAccountDto, PurchaseAccountPaymentDto, PurchaseNextInvoiceDto, PurchaseNextLineDto, PurchaseOpenInvoiceDto, PurchasePaymentListDto, BuyerContactDto, BuyerContactPutDto, PurchaseLastPaymentDto,
};

/** Statuses the buyer list accepts (`all` is sent as no parameter). Draft is not valid for a buyer. */
export type PurchaseInvoiceStatus = 'all' | 'open' | 'partial' | 'past-due' | 'paid' | 'void' | 'closed' | 'unpaid' | 'paid-year';
export type PurchaseInvoiceSource = 'order' | 'recurring' | 'manual';
export type PurchaseInvoiceSort = 'date' | 'due' | 'amount' | 'seller';
export type GetPurchaseInvoicesArg = {
  search?: string; status?: PurchaseInvoiceStatus; sellerCompanyId?: number; source?: PurchaseInvoiceSource; sort: PurchaseInvoiceSort; descending: boolean; page: number; pageSize: number;
};

const CONTACT_TAG = { type: 'Invoices', id: 'BILLING-CONTACT' } as const;
export type PurchasePaymentsCsvFile = { text: string; fileName: string };

// The account page follows payments, invoices, runs, stops and quote signing through the tags those writes already invalidate.
const ACCOUNT_TAGS = [INVOICES_TAG, STATEMENT_TAG, CHARGES_TAG, QUOTES_TAG];

export const purchasesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: whether the caller's company is a seller (owns a book row) and the sellers it buys from, oldest first. Never fails for a signed-in user.
    getPurchaseContext: builder.query<PurchaseContextDto, void>({
      query: () => ({ url: `${base}/context` }),
      providesTags: [CONTEXT_TAG],
    }),
    // 200: the quotes of the caller (sent, accepted, declined, and its own requests), newest first, with the KPI counts. `sellerCompanyId` narrows to one seller.
    getPurchaseQuotes: builder.query<PurchaseQuoteListDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: `${base}/quotes`, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: [QUOTES_TAG, QUICK_TAG],
    }),
    // 200: one quote with its lines; 404 QuoteNotFound.
    getPurchaseQuote: builder.query<PurchaseQuoteDto, number>({
      query: (id) => ({ url: `${base}/quotes/${id}` }),
      providesTags: (_result, _error, id) => [{ type: 'Quotes', id }],
    }),
    // 200: the orders of the caller, newest first, with the KPI figures.
    getPurchaseOrders: builder.query<PurchaseOrderListDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: `${base}/orders`, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: [ORDERS_TAG],
    }),
    // 200: one order with its lines; 404 OrderNotFound.
    getPurchaseOrder: builder.query<PurchaseOrderDto, number>({
      query: (id) => ({ url: `${base}/orders/${id}` }),
      providesTags: (_result, _error, id) => [{ type: 'Orders', id }],
    }),
    // 200: one page of the caller's issued, void and closed invoices with the KPI figures of all of them. 400 ValidationFailed (Status, Source, Sort, Page, PageSize).
    getPurchaseInvoices: builder.query<PurchaseInvoiceListDto, GetPurchaseInvoicesArg>({
      query: ({ search, status, sellerCompanyId, source, sort, descending, page, pageSize }) => {
        const params: Record<string, string | number | boolean> = { sort, descending, page, pageSize };
        const text = search?.trim();
        if (text) params.search = text;
        if (status && status !== 'all') params.status = status;
        if (sellerCompanyId) params.sellerCompanyId = sellerCompanyId;
        if (source) params.source = source;
        return { url: `${base}/invoices`, params };
      },
      providesTags: [INVOICES_TAG],
    }),
    // 200: one invoice with lines and valid payments; 404 InvoiceNotFound.
    getPurchaseInvoice: builder.query<PurchaseInvoiceDto, number>({
      query: (id) => ({ url: `${base}/invoices/${id}` }),
      providesTags: (_result, _error, id) => [{ type: 'Invoices', id }],
    }),
    // 200: the seller's statement of the caller's account for the month containing `month` (yyyy-MM-dd; default the seller's current month; the oldest seller when none is given).
    // 400 Month; 404 SellerNotFound.
    getPurchaseStatement: builder.query<StatementDto, { sellerCompanyId?: number; month?: string }>({
      query: ({ sellerCompanyId, month }) => {
        const params: Record<string, string | number> = {};
        if (sellerCompanyId) params.sellerCompanyId = sellerCompanyId;
        if (month) params.month = month;
        return { url: `${base}/statement`, params };
      },
      providesTags: [STATEMENT_TAG],
    }),
    // 200: the caller's account with one seller (the oldest when none is given); 404 SellerNotFound.
    getPurchaseAccount: builder.query<PurchaseAccountDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: `${base}/account`, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: ACCOUNT_TAGS,
    }),
    // 200: one page of the caller's payments to one seller, newest first. 400 ValidationFailed (Page, PageSize); 404 SellerNotFound.
    getPurchasePayments: builder.query<PurchasePaymentListDto, { sellerCompanyId: number; page: number; pageSize: number; year?: number }>({
      query: (params) => ({ url: `${base}/payments`, params }),
      providesTags: ACCOUNT_TAGS,
    }),
    // The CSV of all the payments of a year, or of all years, read as text with the server's file name. No tag: run it through `.unwrap()`.
    exportPurchasePayments: builder.query<PurchasePaymentsCsvFile, { sellerCompanyId: number; year?: number }>({
      query: (params) => ({
        url: `${base}/payments/export`,
        params,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          if (!response.ok) {
            try {
              return JSON.parse(text);
            } catch {
              return text;
            }
          }
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'payments.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as PurchasePaymentsCsvFile,
      keepUnusedDataFor: 0,
    }),
    // 200: the caller company's billing contact; Version 0 when there is none.
    getBuyerContact: builder.query<BuyerContactDto, void>({
      query: () => ({ url: `${base}/billing-contact` }),
      providesTags: [CONTACT_TAG],
    }),
    // 200: the saved contact. 400 ValidationFailed (Name, Email, Phone, Address, PurchaseOrderNumber); 409 BillingContactChanged. The contact shows on the account pages, on invoice drafts and in the seller's
    // account window, so both tag types are invalidated, also on an error (a 409 means stale).
    saveBuyerContact: builder.mutation<BuyerContactDto, BuyerContactPutDto>({
      query: (body) => ({ url: `${base}/billing-contact`, method: 'PUT', body }),
      invalidatesTags: ['Invoices', 'CompanyAccounts'],
    }),
    // 200: the caller's recurring charges from one seller (the oldest when none is given); 404 SellerNotFound.
    getPurchaseSubscription: builder.query<PurchaseSubscriptionDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: `${base}/subscription`, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: [CHARGES_TAG],
    }),
  }),
});

export const {
  useGetPurchaseContextQuery, useGetPurchaseQuotesQuery, useGetPurchaseQuoteQuery, useLazyGetPurchaseQuoteQuery, useGetPurchaseOrdersQuery, useGetPurchaseOrderQuery, useLazyGetPurchaseOrderQuery,
  useGetPurchaseInvoicesQuery, useGetPurchaseInvoiceQuery, useLazyGetPurchaseInvoiceQuery, useGetPurchaseStatementQuery, useGetPurchaseSubscriptionQuery,
  useGetPurchaseAccountQuery, useGetPurchasePaymentsQuery,
  useLazyExportPurchasePaymentsQuery, useGetBuyerContactQuery, useSaveBuyerContactMutation,
} = purchasesApi;

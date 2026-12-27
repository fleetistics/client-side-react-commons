import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SalesListDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesListDto';
import type { SalesRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesRowDto';
import type { SalesFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesFiguresDto';
import type { SalesAccountDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesAccountDto';
import type { SalesAccountListDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesAccountListDto';
import type { SalesContactDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesContactDto';
import type { SalesPaymentTermDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesPaymentTermDto';
import type { SalesDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDetailDto';
import type { SalesLineDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesLineDto';
import type { SalesLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesLineInDto';
import type { SalesPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesPreviewDto';
import type { SalesPreviewResultDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesPreviewResultDto';
import type { SalesQuoteWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteWriteDto';
import type { SalesQuotePutDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuotePutDto';
import type { SalesSendDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSendDto';
import type { SalesReviseDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReviseDto';
import type { SalesReasonDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesReasonDto';
import type { SalesStepDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesStepDto';
import type { SalesDayDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDayDto';
import type { SalesShipDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesShipDto';
import type { SalesSentDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSentDto';
import type { SalesRevisionDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesRevisionDto';
import type { SalesSignatureDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSignatureDto';
import type { SalesSignedCopy } from '@/client-side.Commons/dataLayer/open-api/models/SalesSignedCopy';
import type { SalesSnapshot } from '@/client-side.Commons/dataLayer/open-api/models/SalesSnapshot';
import type { SalesSnapshotLine } from '@/client-side.Commons/dataLayer/open-api/models/SalesSnapshotLine';
import type { SalesOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesOrderDto';
import type { SalesOrderLineDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesOrderLineDto';
import type { SalesSigningDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSigningDto';
import type { SalesSignDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSignDto';
import type { SalesDeclineDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDeclineDto';

// api-server's SalesOrdersController (/api/billing/sales): the seller's Quotes & Orders, and PurchaseSigningController (/api/billing/purchases/quotes/{id}/...): the buyer signs.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>); 404 QuoteNotFound, LineNotFound;
// 409 QuoteStatusChanged, QuoteChanged, PricesChanged, QuantitiesDiffer, CannotSend, NoChange, OrderStatusChanged, OrderInvoiced, OrderShipped, ContentChanged,
//     and for the buyer QuoteRevised, QuoteExpired, QuoteWithdrawn, QuoteAlreadyAnswered, CreditUnavailable.
// Issue, expiry and step days are plain dates (yyyy-MM-dd); the times are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'billing/sales';
const buyer = APP_CONFIG.BASE_API_URL + 'billing/purchases/quotes';

export type {
  SalesListDto, SalesRowDto, SalesFiguresDto, SalesAccountDto, SalesAccountListDto, SalesContactDto, SalesPaymentTermDto, SalesDetailDto, SalesLineDto, SalesLineInDto, SalesPreviewDto, SalesPreviewResultDto, SalesQuoteWriteDto, SalesQuotePutDto, SalesSendDto, SalesReviseDto, SalesReasonDto, SalesStepDto, SalesDayDto, SalesShipDto, SalesSentDto, SalesRevisionDto, SalesSignatureDto, SalesSignedCopy, SalesSnapshot, SalesSnapshotLine, SalesOrderDto, SalesOrderLineDto, SalesSigningDto, SalesSignDto, SalesDeclineDto,
};

// Every write reloads what it can change elsewhere: the old Billing pages, the discounts and the terms counts. Errors reload too, so a 409 shows the current state.
const WRITE_TAGS = [
  'BillingSales', 'BillingDiscounts', 'BillingTerms', { type: 'Quotes', id: 'LIST' }, { type: 'Orders', id: 'LIST' }, { type: 'Invoices', id: 'LIST' }, { type: 'Invoices', id: 'CHARGES' },
] as const;
const writes = () => [...WRITE_TAGS];
/** The detail also follows the invoice made from its order. */
const READ_TAGS = ['BillingSales', { type: 'Orders', id: 'LIST' }, { type: 'Invoices', id: 'LIST' }, { type: 'Quotes', id: 'LIST' }] as const;

const once = { retryCondition: () => false };
const post = (url: string, body: unknown, key: string) => ({ url, method: 'POST', body, headers: { 'Idempotency-Key': key } });
const put = (url: string, body: unknown) => ({ url, method: 'PUT', body });

export type SalesLineStep = { id: number; lineId: number };

export const salesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSalesList: builder.query<SalesListDto, void>({
      query: () => ({ url: base }),
      providesTags: [...READ_TAGS],
    }),
    getSalesAccounts: builder.query<SalesAccountListDto, string>({
      query: (search) => ({ url: `${base}/accounts`, params: search ? { search } : {} }),
    }),
    getSalesQuote: builder.query<SalesDetailDto, number>({
      query: (id) => ({ url: `${base}/quotes/${id}` }),
      providesTags: [...READ_TAGS],
      extraOptions: once,
    }),
    /** A read sent as POST: it writes nothing, so nothing is reloaded. */
    previewSalesQuote: builder.query<SalesPreviewResultDto, SalesPreviewDto>({
      query: (body) => ({ url: `${base}/preview`, method: 'POST', body }),
      keepUnusedDataFor: 0,
      extraOptions: once,
    }),
    createSalesQuote: builder.mutation<SalesDetailDto, { body: SalesQuoteWriteDto; key: string }>({
      query: ({ body, key }) => post(`${base}/quotes`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    updateSalesQuote: builder.mutation<SalesDetailDto, { id: number; body: SalesQuotePutDto }>({
      query: ({ id, body }) => put(`${base}/quotes/${id}`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    sendSalesQuote: builder.mutation<SalesSentDto, { id: number; body: SalesSendDto; key: string }>({
      query: ({ id, body, key }) => post(`${base}/quotes/${id}/send`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    reviseSalesQuote: builder.mutation<SalesSentDto, { id: number; body: SalesReviseDto; key: string }>({
      query: ({ id, body, key }) => post(`${base}/quotes/${id}/revise`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    withdrawSalesQuote: builder.mutation<SalesDetailDto, { id: number; body: SalesReasonDto; key: string }>({
      query: ({ id, body, key }) => post(`${base}/quotes/${id}/withdraw`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    shipSalesLine: builder.mutation<SalesDetailDto, SalesLineStep & { body: SalesShipDto }>({
      query: ({ id, lineId, body }) => put(`${base}/orders/${id}/lines/${lineId}/ship`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    deliverSalesLine: builder.mutation<SalesDetailDto, SalesLineStep & { body: SalesDayDto }>({
      query: ({ id, lineId, body }) => put(`${base}/orders/${id}/lines/${lineId}/deliver`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    completeSalesService: builder.mutation<SalesDetailDto, SalesLineStep & { body: SalesDayDto }>({
      query: ({ id, lineId, body }) => put(`${base}/orders/${id}/lines/${lineId}/done`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    enableSalesLineBilling: builder.mutation<SalesDetailDto, SalesLineStep & { body: SalesStepDto }>({
      query: ({ id, lineId, body }) => put(`${base}/orders/${id}/lines/${lineId}/enable-billing`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    cancelSalesOrder: builder.mutation<SalesDetailDto, { id: number; body: SalesReasonDto; key: string }>({
      query: ({ id, body, key }) => post(`${base}/orders/${id}/cancel`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),

    // ---- The buyer ----
    getQuoteSigning: builder.query<SalesSigningDto, number>({
      query: (id) => ({ url: `${buyer}/${id}/signing` }),
      providesTags: ['BillingSales'],
      keepUnusedDataFor: 0,
      extraOptions: once,
    }),
    signQuote: builder.mutation<SalesSigningDto, { id: number; body: SalesSignDto; key: string }>({
      query: ({ id, body, key }) => post(`${buyer}/${id}/sign`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    declineSalesQuote: builder.mutation<SalesSigningDto, { id: number; body: SalesDeclineDto; key: string }>({
      query: ({ id, body, key }) => post(`${buyer}/${id}/decline`, body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
  }),
});

export const {
  useGetSalesListQuery, useGetSalesAccountsQuery, useGetSalesQuoteQuery, usePreviewSalesQuoteQuery, useCreateSalesQuoteMutation, useUpdateSalesQuoteMutation, useSendSalesQuoteMutation,
  useReviseSalesQuoteMutation, useWithdrawSalesQuoteMutation, useShipSalesLineMutation, useDeliverSalesLineMutation, useCompleteSalesServiceMutation, useEnableSalesLineBillingMutation,
  useCancelSalesOrderMutation, useGetQuoteSigningQuery, useSignQuoteMutation, useDeclineSalesQuoteMutation,
} = salesApi;

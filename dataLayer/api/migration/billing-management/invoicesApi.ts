import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { InvoiceCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceCreateDto';
import type { InvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceDto';
import type { InvoiceFilteredSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceFilteredSummaryDto';
import type { InvoiceEventDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceEventDto';
import type { InvoiceIssueDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceIssueDto';
import type { InvoiceLineDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceLineDto';
import type { InvoiceLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceLineInDto';
import type { InvoiceListDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceListDto';
import type { InvoiceListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceListItemDto';
import type { InvoicePaymentDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoicePaymentDto';
import type { InvoicePutDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoicePutDto';
import type { InvoiceReasonDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceReasonDto';
import type { InvoiceSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceSettingsDto';
import type { InvoiceSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceSummaryDto';
import type { InvoiceTaxActionDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceTaxActionDto';
import type { InvoiceTaxDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceTaxDto';
import type { InvoiceTaxPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceTaxPreviewDto';
import type { InvoiceTaxPreviewResultDto } from '@/client-side.Commons/dataLayer/open-api/models/InvoiceTaxPreviewResultDto';
import type { PaymentCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentCreateDto';
import type { PaymentDetailsDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentDetailsDto';
import type { RecurringChargeDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringChargeDto';
import type { RecurringPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringPreviewDto';
import type { RecurringPreviewInvoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringPreviewInvoiceDto';
import type { RecurringPreviewLineDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringPreviewLineDto';
import type { RemitToDto } from '@/client-side.Commons/dataLayer/open-api/models/RemitToDto';
import type { RemitToPutDto } from '@/client-side.Commons/dataLayer/open-api/models/RemitToPutDto';
import type { RecurringRunDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringRunDto';
import type { RecurringRunResultDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringRunResultDto';
import type { StatementAgingDto } from '@/client-side.Commons/dataLayer/open-api/models/StatementAgingDto';
import type { StatementDto } from '@/client-side.Commons/dataLayer/open-api/models/StatementDto';
import type { StatementLineDto } from '@/client-side.Commons/dataLayer/open-api/models/StatementLineDto';

// api-server's InvoicesController (/api/billing/invoices, plus POST /api/billing/orders/{id}/invoice), RecurringBillingController (/api/billing/recurring, GET /api/billing/orders/{id}/charges)
// StatementsController (/api/billing/statements) and RemitToController (/api/billing/remit-to). Any member of the seller company may call; every route is scoped to the caller's company. Version is the stale-edit token (send it back unchanged).
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>, lines as errors["Lines[i].<Field>"], list: Search, Status, Kind, Sort, Page, PageSize; run, preview and statement: Month; remit-to: Payee, Address, Phone, Email, Note), IdempotencyKeyMissing / IdempotencyKeyInvalid,
//       NoCompany (writes), InvalidBuyer (BuyerCompanyId), InvalidContact (BuyerContactUserId), InvalidProduct (Lines[i].ProductId);
//   404 InvoiceNotFound, PaymentNotFound, ChargeNotFound, OrderNotFound, AccountNotFound (statement buyer not in the book);
//   409 InvoiceStatusChanged, InvoiceChanged (stale Version), InvoiceHasPayments, AmountExceedsBalance, PaymentStatusChanged, OrderStatusChanged, OrderAlreadyInvoiced, OrderNothingToInvoice,
//       ChargeStatusChanged, RemitToChanged (stale Version).
// 401 is handled by the shared API layer. Every mutation also invalidates on an error (404 and 409 mean stale).
const base = APP_CONFIG.BASE_API_URL + 'billing/invoices';
const recurringBase = APP_CONFIG.BASE_API_URL + 'billing/recurring';
const ordersBase = APP_CONFIG.BASE_API_URL + 'billing/orders';

const LIST_TAG = { type: 'Invoices', id: 'LIST' } as const;
const SETTINGS_TAG = { type: 'Invoices', id: 'SETTINGS' } as const;
const CHARGES_TAG = { type: 'Invoices', id: 'CHARGES' } as const;
const STATEMENT_TAG = { type: 'Invoices', id: 'STATEMENT' } as const;
const PREVIEW_TAG = { type: 'Invoices', id: 'PREVIEW' } as const;
const REMIT_TAG = { type: 'Invoices', id: 'REMIT' } as const;
const idTag = (id: number) => ({ type: 'Invoices', id }) as const;
const ACCOUNTS_TAG = { type: 'CompanyAccounts', id: 'LIST' } as const;
/** What a mutation that moves a balance or MRR refreshes. */
const moneyTags = (id: number) => [LIST_TAG, idTag(id), STATEMENT_TAG, ACCOUNTS_TAG];

export type {
  InvoiceSettingsDto, InvoiceListItemDto, InvoiceSummaryDto, InvoiceFilteredSummaryDto, InvoiceListDto, InvoiceLineDto, InvoicePaymentDto, InvoiceEventDto, InvoiceDto, InvoiceCreateDto, InvoiceLineInDto, InvoicePutDto,
  InvoiceIssueDto, InvoiceReasonDto, PaymentCreateDto, PaymentDetailsDto, RecurringPreviewDto, RecurringPreviewInvoiceDto, RecurringPreviewLineDto, RemitToDto, RemitToPutDto, RecurringRunDto, RecurringRunResultDto, RecurringChargeDto, StatementDto, StatementLineDto, StatementAgingDto,
  InvoiceTaxActionDto, InvoiceTaxDto, InvoiceTaxPreviewDto, InvoiceTaxPreviewResultDto,
};

/** The list filters the server accepts (`all` is sent as no parameter). */
export type InvoiceStatusFilter = 'all' | 'draft' | 'open' | 'partial' | 'past-due' | 'paid' | 'void' | 'closed' | 'unpaid' | 'paid-month';
export type InvoiceKind = 'one-time' | 'monthly';
export type InvoiceSort = 'date' | 'due' | 'amount' | 'customer';
export type GetInvoicesArg = { search?: string; status?: InvoiceStatusFilter; buyerCompanyId?: number; archived?: boolean; jobsOnly?: boolean; kind?: InvoiceKind; month?: string; sort: InvoiceSort; descending: boolean; page: number; pageSize: number };
type Keyed = { key: string };

export const invoicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: Today in the seller's zone, the seller's tax rate (TaxRateIsSet false when none), the payment methods and the payment terms. Re-read each time a dialog opens.
    getInvoiceSettings: builder.query<InvoiceSettingsDto, void>({
      query: () => ({ url: `${base}/settings` }),
      providesTags: [SETTINGS_TAG],
    }),
    // 200: one page with the summary of the whole book and `Filtered`, the figures of the rows matching every filter. Search is number or customer; `archived` shows archived invoices too;
    // status `unpaid` = issued with a balance; `buyerCompanyId` = one account only;
    // `jobsOnly` = invoices of jobs, the summary included.
    getInvoices: builder.query<InvoiceListDto, GetInvoicesArg>({
      query: ({ search, status, buyerCompanyId, archived, jobsOnly, kind, month, sort, descending, page, pageSize }) => {
        const params: Record<string, string | number | boolean> = { sort, descending, page, pageSize };
        const text = search?.trim();
        if (text) params.search = text;
        if (status && status !== 'all') params.status = status;
        if (buyerCompanyId) params.buyerCompanyId = buyerCompanyId;
        if (archived) params.archived = true;
        // "yyyy-MM": the invoices issued in that month.
        if (month) params.month = `${month}-01`;
        if (jobsOnly) params.jobsOnly = true;
        if (kind) params.kind = kind;
        return { url: base, params };
      },
      providesTags: [LIST_TAG],
    }),
    // 200: every invoice of the list filters, unpaged, as a CSV file (text/csv). Read as text; no tag, the file is not cached for reuse.
    exportInvoices: builder.query<{ text: string; fileName: string }, Omit<GetInvoicesArg, 'page' | 'pageSize' | 'jobsOnly' | 'kind' | 'month'>>({
      query: ({ search, status, buyerCompanyId, archived, sort, descending }) => {
        const params: Record<string, string | number | boolean> = { sort, descending };
        const text = search?.trim();
        if (text) params.search = text;
        if (status && status !== 'all') params.status = status;
        if (buyerCompanyId) params.buyerCompanyId = buyerCompanyId;
        if (archived) params.archived = true;
        return {
          url: `${base}/export`,
          params,
          responseHandler: async (response: Response) => {
            const body = await response.text();
            const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
            return { text: body, fileName: match?.[1] ?? 'invoices.csv' };
          },
        };
      },
      // A response handler may hand back an object, which RTK Query then stores as the result. The type is set here.
      transformResponse: (value: unknown) => value as { text: string; fileName: string },
    }),
    // 200: one invoice with lines, payments (newest first) and events (oldest first); 404 InvoiceNotFound.
    getInvoice: builder.query<InvoiceDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: (_result, _error, id) => [idTag(id)],
    }),
    // 201: a draft with one blank line. [Idempotent]: `key` is a GUID made once per dialog flow and sent as the Idempotency-Key header (a retry resends the same key; renewed after a final answer).
    createInvoice: builder.mutation<InvoiceDto, InvoiceCreateDto & Keyed>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: the saved draft with its new Version. 404 / 409 InvoiceChanged, InvoiceStatusChanged mean stale.
    updateInvoice: builder.mutation<InvoiceDto, { id: number; body: InvoicePutDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id), 'Jobs'],
    }),
    // 200: the draft with its new Version after its sales tax was removed, applied, re-addressed or taken from the settings. 409 InvoiceChanged, InvoiceStatusChanged, SalesTaxCannotApply.
    changeInvoiceSalesTax: builder.mutation<InvoiceDto, { id: number; body: InvoiceTaxActionDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/sales-tax`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id), 'Jobs'],
    }),
    // 200: the figures a save of the draft would give. Saves nothing.
    previewInvoiceSalesTax: builder.query<InvoiceTaxPreviewResultDto, { id: number; body: InvoiceTaxPreviewDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/sales-tax/preview`, method: 'POST', body }),
      providesTags: (_result, _error, { id }) => [idTag(id)],
    }),
    // 200: the invoice, now issued (a repeat answers 409 InvoiceStatusChanged).
    issueInvoice: builder.mutation<InvoiceDto, { id: number; body: InvoiceIssueDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/issue`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, { id }) => [...moneyTags(id), 'Jobs' as const],
    }),
    // 200: the invoice, now void, with the reason (a repeat answers 409 InvoiceStatusChanged; 409 InvoiceHasPayments when a valid payment exists).
    voidInvoice: builder.mutation<InvoiceDto, { id: number; body: InvoiceReasonDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/void`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { id }) => [...moneyTags(id), CHARGES_TAG, PREVIEW_TAG, 'BillingSales' as const, 'Jobs' as const],
    }),
    // 200: the invoice, now closed (written off), with the reason (a repeat answers 409 InvoiceStatusChanged).
    closeInvoice: builder.mutation<InvoiceDto, { id: number; body: InvoiceReasonDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/close`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { id }) => [...moneyTags(id), 'Jobs' as const],
    }),
    // 200: the invoice, now archived (a repeat answers 409 InvoiceStatusChanged).
    archiveInvoice: builder.mutation<InvoiceDto, number>({
      query: (id) => ({ url: `${base}/${id}/archive`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, idTag(id)],
    }),
    // 200: the invoice, no longer archived (a repeat answers 409 InvoiceStatusChanged).
    unarchiveInvoice: builder.mutation<InvoiceDto, number>({
      query: (id) => ({ url: `${base}/${id}/unarchive`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, idTag(id)],
    }),
    // 201: a new draft copied from the invoice. [Idempotent]: `key` is a GUID made once per button flow.
    duplicateInvoice: builder.mutation<InvoiceDto, { id: number } & Keyed>({
      query: ({ id, key }) => ({ url: `${base}/${id}/duplicate`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG, 'Jobs'],
    }),
    // 201: the invoice of an order's one-time lines (POST /api/billing/orders/{id}/invoice). [Idempotent]: `key` is a GUID made once per confirm dialog.
    // 404 OrderNotFound; 409 OrderStatusChanged, OrderAlreadyInvoiced, OrderNothingToInvoice.
    createInvoiceFromOrder: builder.mutation<InvoiceDto, { orderId: number } & Keyed>({
      query: ({ orderId, key }) => ({ url: `${ordersBase}/${orderId}/invoice`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      invalidatesTags: (_result, _error, { orderId }) => [LIST_TAG, { type: 'Orders', id: 'LIST' }, { type: 'Orders', id: orderId }, ACCOUNTS_TAG],
    }),
    // 201: the invoice after the payment. [Idempotent]: `key` is a GUID made once per dialog. 409 AmountExceedsBalance, InvoiceStatusChanged.
    recordPayment: builder.mutation<InvoiceDto, { id: number; body: PaymentCreateDto } & Keyed>({
      query: ({ id, body, key }) => ({ url: `${base}/${id}/payments`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: (_result, _error, { id }) => [...moneyTags(id), 'Jobs' as const],
    }),
    // 200: the invoice after the void, with the reason (a repeat answers 409 PaymentStatusChanged).
    voidPayment: builder.mutation<InvoiceDto, { id: number; paymentId: number; body: InvoiceReasonDto }>({
      query: ({ id, paymentId, body }) => ({ url: `${base}/${id}/payments/${paymentId}/void`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { id }) => [...moneyTags(id), 'Jobs' as const],
    }),
    // 200: one batch of the month's recurring billing (up to 200 buyers); HasMore says call again. A repeat creates nothing twice.
    runRecurring: builder.mutation<RecurringRunResultDto, RecurringRunDto>({
      query: (body) => ({ url: `${recurringBase}/run`, method: 'POST', body }),
      invalidatesTags: () => [LIST_TAG, CHARGES_TAG, PREVIEW_TAG, STATEMENT_TAG, ACCOUNTS_TAG, 'BillingSales'],
    }),
    // 200: what a run of that month (yyyy-MM-dd, any day) would make now, at most 200 buyers. Writes nothing. 400 Month.
    getRecurringPreview: builder.query<RecurringPreviewDto, string>({
      query: (month) => ({ url: `${recurringBase}/preview`, params: { month } }),
      providesTags: [PREVIEW_TAG],
    }),
    // 200: the company's remit-to details; Version 0 with empty Payee and Address when none are stored.
    getRemitTo: builder.query<RemitToDto, void>({
      query: () => ({ url: `${APP_CONFIG.BASE_API_URL}billing/remit-to` }),
      providesTags: [REMIT_TAG],
    }),
    // 200: saved, with the new Version. 400 field errors; 409 RemitToChanged. Invoices show these details, so they are read again.
    saveRemitTo: builder.mutation<RemitToDto, RemitToPutDto>({
      query: (body) => ({ url: `${APP_CONFIG.BASE_API_URL}billing/remit-to`, method: 'PUT', body }),
      invalidatesTags: ['Invoices'],
    }),
    // 200: the recurring charges of an order (GET /api/billing/orders/{id}/charges); 404 OrderNotFound.
    getOrderCharges: builder.query<RecurringChargeDto[], number>({
      query: (orderId) => ({ url: `${ordersBase}/${orderId}/charges` }),
      providesTags: [CHARGES_TAG],
    }),
    // 200: the charge, stopped from the current month (a repeat answers 409 ChargeStatusChanged).
    stopCharge: builder.mutation<RecurringChargeDto, number>({
      query: (id) => ({ url: `${recurringBase}/charges/${id}/stop`, method: 'POST' }),
      invalidatesTags: () => [CHARGES_TAG, PREVIEW_TAG, ACCOUNTS_TAG, 'BillingSales'],
    }),
    // 200: the charge, active again (a repeat answers 409 ChargeStatusChanged).
    resumeCharge: builder.mutation<RecurringChargeDto, number>({
      query: (id) => ({ url: `${recurringBase}/charges/${id}/resume`, method: 'POST' }),
      invalidatesTags: () => [CHARGES_TAG, PREVIEW_TAG, ACCOUNTS_TAG, 'BillingSales'],
    }),
    // 200: the statement of one account for the month containing `month` (yyyy-MM-dd; default the current month); 400 Month; 404 AccountNotFound.
    getStatement: builder.query<StatementDto, { buyerCompanyId: number; month?: string }>({
      query: ({ buyerCompanyId, month }) => ({ url: `${APP_CONFIG.BASE_API_URL}billing/statements/${buyerCompanyId}`, params: month ? { month } : undefined }),
      providesTags: [STATEMENT_TAG],
    }),
  }),
});

export const {
  useGetInvoiceSettingsQuery, useGetInvoicesQuery, useGetInvoiceQuery, useLazyGetInvoiceQuery, useLazyExportInvoicesQuery, useCreateInvoiceMutation, useUpdateInvoiceMutation, useIssueInvoiceMutation, useVoidInvoiceMutation,
  useCloseInvoiceMutation, useArchiveInvoiceMutation, useUnarchiveInvoiceMutation, useDuplicateInvoiceMutation, useCreateInvoiceFromOrderMutation, useRecordPaymentMutation,
  useVoidPaymentMutation, useChangeInvoiceSalesTaxMutation, usePreviewInvoiceSalesTaxQuery, useRunRecurringMutation, useGetRecurringPreviewQuery, useGetRemitToQuery, useSaveRemitToMutation, useGetOrderChargesQuery, useStopChargeMutation, useResumeChargeMutation, useGetStatementQuery,
} = invoicesApi;

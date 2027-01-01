import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CreatedJobQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/CreatedJobQuoteDto';
import type { JobHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobHistoryDto';
import type { JobQuoteLineDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteLineDto';
import type { JobQuoteLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteLineInDto';
import type { SaveSalesQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveSalesQuoteDto';
import type { SalesOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesOptionDto';
import type { SalesQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteDto';
import type { SalesQuoteExpiryDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteExpiryDto';
import type { SalesQuotePageDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuotePageDto';
import type { SalesQuoteRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteRowDto';
import type { SalesQuoteSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteSettingsDto';
import type { SalesQuoteSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesQuoteSummaryDto';
import type { UpdateSalesQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateSalesQuoteDto';

export type { CreatedJobQuoteDto, JobHistoryDto, JobQuoteLineDto, JobQuoteLineInDto, SaveSalesQuoteDto, SalesOptionDto, SalesQuoteDto, SalesQuoteExpiryDto, SalesQuotePageDto, SalesQuoteRowDto, SalesQuoteSettingsDto, SalesQuoteSummaryDto, UpdateSalesQuoteDto };

// api-server's SalesQuotesController (/api/sales/quotes). A quote whose customer the caller does not see in Contacts does not exist here.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>), NoCompany (writes); 404 QuoteNotFound; 409 QuoteStatus, QuoteChanged,
// QuoteExpired, QuoteTotalZero. Status 1 draft, 2 sent, 3 accepted, 4 declined. Days are "yyyy-MM-dd", moments unix seconds. Every step sends the quote's Version.
const base = APP_CONFIG.BASE_API_URL + 'sales/quotes';
const once = { retryCondition: () => false };
const DOCS = { type: 'Sales', id: 'DOCS' } as const;
/** Accept makes an invoice, so the Billing invoice data is read again too. A refusal also refreshes: it must show what is there now. */
const touched = [DOCS, { type: 'Invoices', id: 'LIST' }, { type: 'Invoices', id: 'STATEMENT' }, { type: 'CompanyAccounts', id: 'LIST' }] as const;

export type SalesQuoteListArgs = { Status?: string; Search?: string; Sort?: string; Descending: boolean; Page: number };
export type SalesQuoteStep =
  | { id: number; step: 'send' | 'accept' | 'decline'; body: { Version: number } }
  | { id: number; step: 'expiry'; body: { Version: number; ExpiryDate?: string } };

export const salesQuotesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSalesQuotes: builder.query<SalesQuotePageDto, SalesQuoteListArgs>({
      query: ({ Status, Search, Sort, Descending, Page }) => {
        const params: Record<string, string | number | boolean> = { Descending, Page };
        if (Status) params.Status = Status;
        if (Search?.trim()) params.Search = Search.trim();
        if (Sort) params.Sort = Sort;
        return { url: base, params };
      },
      providesTags: [DOCS],
    }),
    getSalesQuoteSummary: builder.query<SalesQuoteSummaryDto, void>({ query: () => ({ url: `${base}/summary` }), providesTags: [DOCS] }),
    getSalesQuote: builder.query<SalesQuoteDto, number>({ query: (id) => ({ url: `${base}/${id}` }), providesTags: [DOCS] }),
    // Without a company: the date and the tax rate. With one: also its contacts, the members who see it and its opportunities.
    getSalesQuoteSettings: builder.query<SalesQuoteSettingsDto, { companyId?: number }>({ query: (params) => ({ url: `${base}/settings`, params }), providesTags: [{ type: 'Sales', id: 'OPPS' }] }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createSalesQuote: builder.mutation<CreatedJobQuoteDto, { body: SaveSalesQuoteDto; key: string }>({
      query: ({ body, key }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [DOCS],
    }),
    updateSalesQuote: builder.mutation<SalesQuoteDto, { id: number; body: UpdateSalesQuoteDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: [DOCS],
    }),
    stepSalesQuote: builder.mutation<SalesQuoteDto, SalesQuoteStep>({
      query: ({ id, step, body }) => ({ url: `${base}/${id}/${step}`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
  }),
});

export const {
  useGetSalesQuotesQuery, useGetSalesQuoteSummaryQuery, useGetSalesQuoteQuery, useGetSalesQuoteSettingsQuery, useCreateSalesQuoteMutation, useUpdateSalesQuoteMutation, useStepSalesQuoteMutation,
} = salesQuotesApi;

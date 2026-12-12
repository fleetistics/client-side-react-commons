import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { QuoteCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteCreateDto';
import type { QuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteDto';
import type { QuoteLineDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteLineDto';
import type { QuoteLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteLineInDto';
import type { QuoteListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteListItemDto';
import type { QuotePutDto } from '@/client-side.Commons/dataLayer/open-api/models/QuotePutDto';
import type { QuoteSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteSettingsDto';
import type { QuoteVersionDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteVersionDto';
import type { OrderDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderDto';

// api-server's QuotesController (/api/billing/quotes): the quotes a company issues to its buyers. Any member of the company may call; every route is scoped to the caller's company.
// Version is the exact stale-edit token (a number; send it back unchanged on PUT and send). Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>, lines as errors["Lines[i].<Field>"]), IdempotencyKeyMissing / IdempotencyKeyInvalid (create), NoCompany (writes only),
//       InvalidBuyer (errors.BuyerContactUserId), InvalidProduct (errors["Lines[i].ProductId"]);
//   404 QuoteNotFound; 409 QuoteStatusChanged (not a draft / not sent any more; convert: not Sent, expired or already ordered), QuoteChanged (someone saved first).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/quotes';

const LIST_TAG = { type: 'Quotes', id: 'LIST' } as const;
const SETTINGS_TAG = { type: 'Quotes', id: 'SETTINGS' } as const;
const idTag = (id: number) => ({ type: 'Quotes', id }) as const;

export type { QuoteSettingsDto, QuoteLineInDto, QuoteCreateDto, QuotePutDto, QuoteVersionDto, QuoteDto, QuoteLineDto, QuoteListItemDto, OrderDto };

export const quotesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the seller's effective tax rate (percent, TaxRateIsSet false when none or unreadable) and Today in the seller's zone. Re-read each time a dialog opens.
    getQuoteSettings: builder.query<QuoteSettingsDto, void>({
      query: () => ({ url: `${base}/settings` }),
      providesTags: [SETTINGS_TAG],
    }),
    // 200: the company's quotes without lines, newest first. Search, the status filter and the stats are done in the page.
    getQuotes: builder.query<QuoteListItemDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 200: one quote with its lines, notes and seller name; 404 QuoteNotFound.
    getQuote: builder.query<QuoteDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: (_result, _error, id) => [idTag(id)],
    }),
    // 201: the new quote. The endpoint is [Idempotent]: `key` is a GUID made once per dialog opening. It goes in the Idempotency-Key header (not the body), and the shared retry of 5xx and
    // network errors resends the same args, so a retry carries the same key. The server replays the first answer for a reused key, so the dialog renews the key after any final answer.
    createQuote: builder.mutation<QuoteDto, QuoteCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: the full quote with its new Version (Send true = Save and Mark Sent, atomic). Also invalidates on an error, so 404 and 409 reload the list and the quote.
    updateQuote: builder.mutation<QuoteDto, { id: number; body: QuotePutDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id)],
    }),
    // 200: the quote, now Sent. A repeat after a lost answer gets 409 QuoteStatusChanged.
    sendQuote: builder.mutation<QuoteDto, { id: number; body: QuoteVersionDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/send`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id)],
    }),
    // 200: the quote, now Declined (no body). A repeat gets 409 QuoteStatusChanged.
    declineQuote: builder.mutation<QuoteDto, number>({
      query: (id) => ({ url: `${base}/${id}/decline`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, idTag(id)],
    }),
    // 201: the order made from a Sent, unexpired quote with no order yet (no body; the quote becomes Accepted). The endpoint is [Idempotent]: `key` is a GUID made once per Convert dialog and sent
    // as the Idempotency-Key header, so the shared retry of 5xx and network errors replays the first answer. 404 QuoteNotFound, 409 QuoteStatusChanged. Also invalidates on an error (404 / 409 mean stale).
    convertQuote: builder.mutation<OrderDto, { id: number; key: string }>({
      query: ({ id, key }) => ({ url: `${base}/${id}/convert`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id), { type: 'Orders', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetQuoteSettingsQuery, useGetQuotesQuery, useGetQuoteQuery, useLazyGetQuoteQuery,
  useCreateQuoteMutation, useUpdateQuoteMutation, useSendQuoteMutation, useDeclineQuoteMutation, useConvertQuoteMutation,
} = quotesApi;

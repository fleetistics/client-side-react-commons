import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { OrderAccountDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderAccountDto';
import type { OrderAccountListDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderAccountListDto';
import type { OrderCancelDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderCancelDto';
import type { OrderContactDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderContactDto';
import type { OrderCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderCreateDto';
import type { OrderDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderDto';
import type { OrderLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderLineInDto';
import type { OrderListDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderListDto';
import type { OrderListItemDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderListItemDto';
import type { OrderLookupItemDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderLookupItemDto';
import type { OrderSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderSettingsDto';
import type { OrderSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderSummaryDto';
import type { OrderWizardResultDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderWizardResultDto';
import type { QuoteLineDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteLineDto';

// api-server's OrdersController (/api/billing/orders): the sales orders a company creates for its buyers. Any member of the company may call; every route is scoped to the caller's company.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>, lines as errors["Lines[i].<Field>"]), IdempotencyKeyMissing / IdempotencyKeyInvalid (wizard), NoCompany (writes only),
//       InvalidBuyer (errors.BuyerCompanyId), InvalidContact (errors.BuyerContactUserId), InvalidProduct (errors["Lines[i].ProductId"]);
//   404 OrderNotFound; 409 OrderStatusChanged (complete / cancel of an order that is not Open any more).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/orders';

const LIST_TAG = { type: 'Orders', id: 'LIST' } as const;
const SETTINGS_TAG = { type: 'Orders', id: 'SETTINGS' } as const;
const idTag = (id: number) => ({ type: 'Orders', id }) as const;

/** An order line has the shape of a quote line. */
export type OrderLineDto = QuoteLineDto;
export type {
  OrderSettingsDto, OrderLookupItemDto, OrderAccountDto, OrderAccountListDto, OrderContactDto, OrderListItemDto, OrderSummaryDto, OrderListDto, OrderLineInDto,
  OrderCreateDto, OrderWizardResultDto, OrderCancelDto, OrderDto,
};

export const ordersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the seller's tax rate (percent; TaxRateIsSet false when none), Today in the seller's zone, the shipping methods and the payment terms. Re-read each time the wizard opens.
    getOrderSettings: builder.query<OrderSettingsDto, void>({
      query: () => ({ url: `${base}/settings` }),
      providesTags: [SETTINGS_TAG],
    }),
    // 200: the accounts of the caller's book (not suspended or archived) with their billing settings and people; `HasMore` when more than `limit` match. Search is name, account number or city.
    getOrderAccounts: builder.query<OrderAccountListDto, { search?: string; limit: number }>({
      query: ({ search, limit }) => {
        const params: Record<string, string | number> = { limit };
        const text = search?.trim();
        if (text) params.search = text;
        return { url: `${base}/accounts`, params };
      },
      providesTags: [{ type: 'Orders', id: 'ACCOUNTS' }],
      keepUnusedDataFor: 60,
    }),
    // 200: the company's orders without lines, newest first, with the summary (open quotes, open and completed orders, recurring added). Search and the status filter are done in the page.
    getOrders: builder.query<OrderListDto, void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 200: one order with its lines; 404 OrderNotFound.
    getOrder: builder.query<OrderDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: (_result, _error, id) => [idTag(id)],
    }),
    // 201: the accepted quote and its order (Order is absent when AsDraft: a draft quote only). The endpoint is [Idempotent]: `key` is a GUID made once per wizard opening and sent as the
    // Idempotency-Key header; the shared retry of 5xx and network errors resends the same args, so a retry carries the same key and the server replays the first answer.
    createOrder: builder.mutation<OrderWizardResultDto, OrderCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: `${base}/wizard`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      // A failure also invalidates the customers and the catalog: InvalidBuyer / InvalidProduct mean they changed.
      invalidatesTags: (_result, error) => (error
        ? [LIST_TAG, { type: 'Quotes', id: 'LIST' }, { type: 'Orders', id: 'ACCOUNTS' }, { type: 'Products', id: 'LIST' }]
        : [LIST_TAG, { type: 'Quotes', id: 'LIST' }]),
    }),
    // 200: the order, now Completed (no body); a completed order with recurring lines also gets its recurring charges (item 15), so the charges and the accounts' MRR are refreshed.
    // A repeat answers 409 OrderStatusChanged. Also invalidates on an error (404 / 409 mean stale).
    completeOrder: builder.mutation<OrderDto, number>({
      query: (id) => ({ url: `${base}/${id}/complete`, method: 'POST' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, idTag(id), { type: 'Invoices', id: 'CHARGES' }, { type: 'CompanyAccounts', id: 'LIST' }],
    }),
    // 200: the order, now Cancelled, with the reason (required, 1..500). A repeat answers 409 OrderStatusChanged. Also invalidates on an error.
    cancelOrder: builder.mutation<OrderDto, { id: number; body: OrderCancelDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/cancel`, method: 'POST', body }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, idTag(id)],
    }),
  }),
});

export const {
  useGetOrderSettingsQuery, useGetOrderAccountsQuery, useGetOrdersQuery, useGetOrderQuery, useLazyGetOrderQuery,
  useCreateOrderMutation, useCompleteOrderMutation, useCancelOrderMutation,
} = ordersApi;

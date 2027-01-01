import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CreateVendorOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateVendorOrderDto';
import type { CreateVendorOrderResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateVendorOrderResultDto';
import type { ReceiveVendorOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/ReceiveVendorOrderDto';
import type { UpdateVendorOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateVendorOrderDto';
import type { VendorOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderDto';
import type { VendorOrderEventDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderEventDto';
import type { VendorOrderItemDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderItemDto';
import type { VendorOrderLineDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderLineDto';
import type { VendorOrderPageDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderPageDto';
import type { VendorOrderReceiptDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderReceiptDto';
import type { VendorOrderRowDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderRowDto';
import type { VendorOrderSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/VendorOrderSummaryDto';

// api-server's VendorOrdersController (/api/inventory/vendor-orders): the company's purchase orders to its vendors, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 404 OrderNotFound; 409 OrderStatus (the message names the
// status), OrderChanged, PricesChanged (nothing was saved), ItemArchived, ItemNotAdjustable. Dates of an order are days as "yyyy-MM-dd"; times are unix
// seconds. Status 1 pending, 2 issued, 3 received, 4 archived, 5 cancelled. Every step sends the order's Version.
const base = APP_CONFIG.BASE_API_URL + 'inventory/vendor-orders';

export type {
  CreateVendorOrderDto,
  CreateVendorOrderResultDto,
  ReceiveVendorOrderDto,
  UpdateVendorOrderDto,
  VendorOrderDto,
  VendorOrderEventDto,
  VendorOrderItemDto,
  VendorOrderLineDto,
  VendorOrderPageDto,
  VendorOrderReceiptDto,
  VendorOrderRowDto,
  VendorOrderSummaryDto,
};

export type VendorOrderFilter = { search?: string; status?: number; branch?: string; show?: 'open' | 'active' };
export type VendorOrderStep = 'issue' | 'close-short' | 'cancel' | 'archive';
export type VendorOrderCsvFile = { text: string; fileName: string };

/** An export of many orders may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 10 * 60 * 1000;
const once = { retryCondition: () => false };

export const vendorOrdersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getVendorOrders: builder.query<VendorOrderPageDto, VendorOrderFilter & { page: number }>({ query: (params) => ({ url: base, params }), providesTags: ['VendorOrders'] }),
    getVendorOrderSummary: builder.query<VendorOrderSummaryDto, void>({ query: () => ({ url: `${base}/summary` }), providesTags: ['VendorOrders'] }),
    // The CSV of every order the filters match, read as text with the server's file name. No tag: run it through `.unwrap()`.
    exportVendorOrders: builder.query<VendorOrderCsvFile, VendorOrderFilter>({
      query: (params) => ({
        url: `${base}/export`,
        params,
        timeout: LONG_TIMEOUT_MS,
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
          return { text, fileName: match?.[1] ?? 'purchase-orders.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as VendorOrderCsvFile,
      keepUnusedDataFor: 0,
    }),
    getVendorOrder: builder.query<VendorOrderDto, number>({ query: (id) => ({ url: `${base}/${id}` }), providesTags: ['VendorOrders', 'Stock'] }),
    // With ids: those items as they are now, for new prices after a refusal. `indexes: null` writes ids=1&ids=2.
    getVendorOrderItems: builder.query<VendorOrderItemDto[], { search?: string; ids?: number[] }>({
      query: ({ search, ids }) => {
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        ids?.forEach((id) => params.append('ids', String(id)));
        return { url: `${base}/items?${params}` };
      },
      providesTags: ['Stock'],
    }),
    getVendorOrderShipTo: builder.query<string[], void>({ query: () => ({ url: `${base}/ship-to` }) }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createVendorOrder: builder.mutation<CreateVendorOrderResultDto, { body: CreateVendorOrderDto; key: string }>({
      query: ({ body, key }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      // Also after an error, so that a refusal shows what is there now.
      invalidatesTags: ['VendorOrders', 'Stock'],
    }),
    updateVendorOrder: builder.mutation<VendorOrderDto, { id: number; body: UpdateVendorOrderDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['VendorOrders', 'Stock'],
    }),
    stepVendorOrder: builder.mutation<VendorOrderDto, { id: number; step: VendorOrderStep; version: number; note?: string }>({
      query: ({ id, step, version, note }) => ({ url: `${base}/${id}/${step}`, method: 'POST', body: { Version: version, Note: note } }),
      extraOptions: once,
      invalidatesTags: ['VendorOrders'],
    }),
    // [Idempotent]. The good units enter the stock.
    receiveVendorOrder: builder.mutation<VendorOrderDto, { id: number; body: ReceiveVendorOrderDto; key: string }>({
      query: ({ id, body, key }) => ({ url: `${base}/${id}/receipts`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['VendorOrders', 'Stock'],
    }),
  }),
});

export const {
  useGetVendorOrdersQuery, useGetVendorOrderSummaryQuery, useLazyExportVendorOrdersQuery, useGetVendorOrderQuery, useGetVendorOrderItemsQuery, useLazyGetVendorOrderItemsQuery,
  useGetVendorOrderShipToQuery, useCreateVendorOrderMutation, useUpdateVendorOrderMutation, useStepVendorOrderMutation, useReceiveVendorOrderMutation,
} = vendorOrdersApi;

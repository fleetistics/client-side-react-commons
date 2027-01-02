import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SalesDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDetailDto';
import type { SalesDayDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesDayDto';
import type { SalesSiteDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSiteDto';
import type { SalesSitePutDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesSitePutDto';
import type { SalesSignStep } from '@/client-side.Commons/dataLayer/open-api/models/SalesSignStep';
import type { SavedLocationDto } from '@/client-side.Commons/dataLayer/open-api/models/SavedLocationDto';
import type { ShipmentDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentDto';
import type { ShipmentItemDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentItemDto';
import type { ShipmentCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentCreateDto';
import type { ShipmentItemWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentItemWriteDto';
import type { ShipmentItemPutDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentItemPutDto';
import type { ShipmentCancelDto } from '@/client-side.Commons/dataLayer/open-api/models/ShipmentCancelDto';
import type { QuoteRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteRequestDto';
import type { QuoteRequestPageDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteRequestPageDto';
import type { QuoteRequestStartDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteRequestStartDto';
import type { QuoteRequestWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteRequestWriteDto';
import type { QuoteRequestCloseDto } from '@/client-side.Commons/dataLayer/open-api/models/QuoteRequestCloseDto';

// api-server's QuoteRequestsController and the delivery routes of SalesOrdersController: where an order goes, its shipments and their photos, and customers' requests for a quote.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>, e.g. "Site.Zip", "Items[0].Carrier"), FileRejected; 403 NotAnAccount;
//   404 QuoteNotFound, LineNotFound, ShipmentNotFound, RequestNotFound, OrderNotFound; 409 QuoteChanged, OrderStatusChanged, ShipmentDelivered, TooManyPhotos, RequestChanged,
//   QuickOrderLimit; 503 FileStorageUnavailable.
const sales = APP_CONFIG.BASE_API_URL + 'billing/sales';
const purchases = APP_CONFIG.BASE_API_URL + 'billing/purchases';

export type {
  SalesSiteDto, SalesSitePutDto, SalesSignStep, SavedLocationDto, ShipmentDto, ShipmentItemDto, ShipmentCreateDto, ShipmentItemWriteDto, ShipmentItemPutDto, ShipmentCancelDto,
  QuoteRequestDto, QuoteRequestPageDto, QuoteRequestStartDto, QuoteRequestWriteDto, QuoteRequestCloseDto,
};

const FILE_TIMEOUT_MS = 10 * 60 * 1000;

async function fileUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

const once = { retryCondition: () => false };
const writes = () => ['BillingSales' as const, { type: 'Orders' as const, id: 'LIST' }, 'Invoices' as const];
const post = (url: string, body: unknown, key: string) => ({ url, method: 'POST', body, headers: { 'Idempotency-Key': key } });
const put = (url: string, body: unknown) => ({ url, method: 'PUT', body });
const shipments = (id: number) => `${sales}/orders/${id}/shipments`;

export type ShipmentPhotoArg = { side: 'sales' | 'purchases'; orderId: number; shipmentId: number; photoId: number };

export const orderCareApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    saveSalesOrderSite: builder.mutation<SalesDetailDto, { id: number; body: SalesSitePutDto }>({
      query: ({ id, body }) => put(`${sales}/orders/${id}/site`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    createShipment: builder.mutation<SalesDetailDto, { id: number; body: ShipmentCreateDto; key: string }>({
      query: ({ id, body, key }) => post(shipments(id), body, key),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    updateShipmentItem: builder.mutation<SalesDetailDto, { id: number; shipmentId: number; itemId: number; body: ShipmentItemPutDto }>({
      query: ({ id, shipmentId, itemId, body }) => put(`${shipments(id)}/${shipmentId}/items/${itemId}`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    deliverShipmentItem: builder.mutation<SalesDetailDto, { id: number; shipmentId: number; itemId: number; body: SalesDayDto }>({
      query: ({ id, shipmentId, itemId, body }) => put(`${shipments(id)}/${shipmentId}/items/${itemId}/deliver`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    cancelShipment: builder.mutation<SalesDetailDto, { id: number; shipmentId: number; body: ShipmentCancelDto }>({
      query: ({ id, shipmentId, body }) => put(`${shipments(id)}/${shipmentId}/cancel`, body),
      extraOptions: once,
      invalidatesTags: writes,
    }),
    // The request body is the picture itself. [Idempotent].
    addShipmentPhoto: builder.mutation<SalesDetailDto, { id: number; shipmentId: number; file: File; key: string }>({
      query: ({ id, shipmentId, file, key }) => ({
        url: `${shipments(id)}/${shipmentId}/photos`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'Idempotency-Key': key },
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: once,
      // Also after an error: the photo may have arrived although the answer did not.
      invalidatesTags: writes,
    }),
    // The photo as an object URL that lives as long as something shows it.
    getShipmentPhoto: builder.query<string, ShipmentPhotoArg>({
      query: ({ side, orderId, shipmentId, photoId }) => ({
        url: `${side === 'sales' ? sales : purchases}/orders/${orderId}/shipments/${shipmentId}/photos/${photoId}`,
        responseHandler: fileUrlOrProblem,
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: once,
      keepUnusedDataFor: 0,
      async onCacheEntryAdded(_arg, { cacheDataLoaded, cacheEntryRemoved, getCacheEntry }) {
        try {
          await cacheDataLoaded;
        } catch {
          return;
        }
        const url = getCacheEntry().data;
        await cacheEntryRemoved;
        if (url) URL.revokeObjectURL(url);
      },
    }),

    // ---- The customer's requests ----
    getMyQuoteRequests: builder.query<QuoteRequestPageDto, number | undefined>({
      query: (sellerCompanyId) => ({ url: `${purchases}/quote-requests`, params: sellerCompanyId ? { sellerCompanyId } : undefined }),
      providesTags: ['QuoteRequests', 'BillingSales'],
      extraOptions: once,
    }),
    createQuoteRequest: builder.mutation<QuoteRequestDto, { body: QuoteRequestWriteDto; key: string }>({
      query: ({ body, key }) => post(`${purchases}/quote-requests`, body, key),
      extraOptions: once,
      invalidatesTags: ['QuoteRequests'],
    }),
    reorderPurchase: builder.mutation<QuoteRequestDto, { orderId: number; key: string }>({
      query: ({ orderId, key }) => post(`${purchases}/orders/${orderId}/reorder`, undefined, key),
      extraOptions: once,
      invalidatesTags: ['QuoteRequests'],
    }),

    // ---- The seller's side of them ----
    getOpenQuoteRequests: builder.query<QuoteRequestDto[], void>({
      query: () => ({ url: `${sales}/quote-requests` }),
      providesTags: ['QuoteRequests', 'BillingSales'],
    }),
    getQuoteRequestStart: builder.query<QuoteRequestStartDto, number>({
      query: (id) => ({ url: `${sales}/quote-requests/${id}/start` }),
      extraOptions: once,
      keepUnusedDataFor: 0,
    }),
    closeQuoteRequest: builder.mutation<QuoteRequestDto[], { id: number; body: QuoteRequestCloseDto }>({
      query: ({ id, body }) => put(`${sales}/quote-requests/${id}/close`, body),
      extraOptions: once,
      invalidatesTags: ['QuoteRequests'],
    }),
  }),
});

export const {
  useSaveSalesOrderSiteMutation, useCreateShipmentMutation, useUpdateShipmentItemMutation, useDeliverShipmentItemMutation, useCancelShipmentMutation, useAddShipmentPhotoMutation,
  useGetShipmentPhotoQuery, useGetMyQuoteRequestsQuery, useCreateQuoteRequestMutation, useReorderPurchaseMutation, useGetOpenQuoteRequestsQuery, useLazyGetQuoteRequestStartQuery,
  useCloseQuoteRequestMutation,
} = orderCareApi;

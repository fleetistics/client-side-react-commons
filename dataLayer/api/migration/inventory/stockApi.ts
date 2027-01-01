import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AdjustStockDto } from '@/client-side.Commons/dataLayer/open-api/models/AdjustStockDto';
import type { AdjustStockResultDto } from '@/client-side.Commons/dataLayer/open-api/models/AdjustStockResultDto';
import type { CreateStockItemDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateStockItemDto';
import type { CreateStockItemResultDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateStockItemResultDto';
import type { SaveStockLocationDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveStockLocationDto';
import type { StockFileDto } from '@/client-side.Commons/dataLayer/open-api/models/StockFileDto';
import type { StockFleetAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/StockFleetAssetDto';
import type { StockFleetAssetPageDto } from '@/client-side.Commons/dataLayer/open-api/models/StockFleetAssetPageDto';
import type { StockItemDto } from '@/client-side.Commons/dataLayer/open-api/models/StockItemDto';
import type { StockLocationDto } from '@/client-side.Commons/dataLayer/open-api/models/StockLocationDto';
import type { StockMovementDto } from '@/client-side.Commons/dataLayer/open-api/models/StockMovementDto';
import type { StockMovementPageDto } from '@/client-side.Commons/dataLayer/open-api/models/StockMovementPageDto';
import type { StockPageDto } from '@/client-side.Commons/dataLayer/open-api/models/StockPageDto';
import type { StockProductOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/StockProductOptionDto';
import type { StockRowDto } from '@/client-side.Commons/dataLayer/open-api/models/StockRowDto';
import type { StockSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/StockSummaryDto';
import type { StockVendorOptionDto } from '@/client-side.Commons/dataLayer/open-api/models/StockVendorOptionDto';
import type { UpdateStockItemDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateStockItemDto';

// api-server's StockController (/api/inventory): the stock of the caller's company, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>), FileRejected; 404 StockItemNotFound, StockLocationNotFound,
// FileNotFound, FileMissing; 409 ItemChanged, NotEnoughStock (the message says how many there are), ItemNotAdjustable, StockLeft, UnitsOut (checked out), UnitsOnOrder, PartNumberTaken,
// ProductAlreadyInStock, LocationNameTaken; 503 FileStorageUnavailable. Dates are unix seconds.
// Ids: type 1 product, 2 service, 3 equipment; file kind 1 picture, 2 specification; movement 1 opening, 2 return, 3 spoilage, 4 out of service, 5 slippage,
// 6 check-out, 7 check-in, 8 order.
const base = APP_CONFIG.BASE_API_URL + 'inventory';

export type {
  AdjustStockDto,
  AdjustStockResultDto,
  CreateStockItemDto,
  CreateStockItemResultDto,
  SaveStockLocationDto,
  StockFileDto,
  StockFleetAssetDto,
  StockFleetAssetPageDto,
  StockItemDto,
  StockLocationDto,
  StockMovementDto,
  StockMovementPageDto,
  StockPageDto,
  StockProductOptionDto,
  StockRowDto,
  StockSummaryDto,
  StockVendorOptionDto,
  UpdateStockItemDto,
};

export type StockFilter = {
  search?: string; typeId?: number; statusId?: number; stateId?: number; locationId?: number; branch?: string; attention?: boolean; archived?: boolean; show?: 'on-hand' | 'valued';
};

export type StockCsvFile = { text: string; fileName: string };

/** A file of up to 10 MB, or an export of many items, may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 10 * 60 * 1000;
const once = { retryCondition: () => false };

/** A file becomes an object URL, so no file bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function fileUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const stockApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStockItems: builder.query<StockPageDto, StockFilter & { page: number }>({ query: (params) => ({ url: `${base}/stock`, params }), providesTags: ['Stock'] }),
    getStockSummary: builder.query<StockSummaryDto, void>({ query: () => ({ url: `${base}/stock/summary` }), providesTags: ['Stock'] }),
    // The CSV of every item the filters match, read as text with the server's file name. No tag: run it through `.unwrap()`.
    exportStock: builder.query<StockCsvFile, StockFilter>({
      query: (params) => ({
        url: `${base}/stock/export`,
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
          return { text, fileName: match?.[1] ?? 'stock.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as StockCsvFile,
      keepUnusedDataFor: 0,
    }),
    getStockItem: builder.query<StockItemDto, number>({ query: (id) => ({ url: `${base}/stock/${id}` }), providesTags: ['Stock'] }),
    getStockItemMovements: builder.query<StockMovementPageDto, { id: number; page: number }>({
      query: ({ id, page }) => ({ url: `${base}/stock/${id}/movements`, params: { page } }),
      providesTags: ['Stock'],
    }),
    getStockAdjustments: builder.query<StockMovementPageDto, number>({ query: (page) => ({ url: `${base}/movements`, params: { page } }), providesTags: ['Stock'] }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createStockItem: builder.mutation<CreateStockItemResultDto, { body: CreateStockItemDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/stock`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['Stock'],
    }),
    updateStockItem: builder.mutation<StockItemDto, { id: number; body: UpdateStockItemDto }>({
      query: ({ id, body }) => ({ url: `${base}/stock/${id}`, method: 'PUT', body }),
      extraOptions: once,
      // Also after an error, so a refused save shows what is there now.
      invalidatesTags: ['Stock'],
    }),
    archiveStockItem: builder.mutation<StockItemDto, { id: number; version: number; restore?: boolean }>({
      query: ({ id, version, restore }) => ({ url: `${base}/stock/${id}/${restore ? 'restore' : 'archive'}`, method: 'POST', body: { Version: version } }),
      extraOptions: once,
      invalidatesTags: ['Stock'],
    }),
    // [Idempotent].
    adjustStockItem: builder.mutation<AdjustStockResultDto, { id: number; body: AdjustStockDto; key: string }>({
      query: ({ id, body, key }) => ({ url: `${base}/stock/${id}/adjust`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: ['Stock'],
    }),
    getStockProducts: builder.query<StockProductOptionDto[], { search?: string }>({ query: (params) => ({ url: `${base}/products`, params }), providesTags: ['Stock', 'Products'] }),
    getStockVendors: builder.query<StockVendorOptionDto[], { search?: string }>({ query: (params) => ({ url: `${base}/vendors`, params }), providesTags: ['Contacts'] }),
    getStockLocations: builder.query<StockLocationDto[], void>({ query: () => ({ url: `${base}/locations` }), providesTags: ['Stock'] }),
    saveStockLocation: builder.mutation<StockLocationDto, { id?: number; name: string }>({
      query: ({ id, name }) => ({ url: id ? `${base}/locations/${id}` : `${base}/locations`, method: id ? 'PUT' : 'POST', body: { Name: name } }),
      extraOptions: once,
      invalidatesTags: ['Stock'],
    }),
    // The request body is the file itself; it replaces the item's file of that kind.
    saveStockFile: builder.mutation<StockFileDto, { id: number; kind: number; file: File }>({
      query: ({ id, kind, file }) => ({
        url: `${base}/stock/${id}/files/${kind}`,
        method: 'PUT',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name) },
        timeout: LONG_TIMEOUT_MS,
      }),
      extraOptions: once,
      invalidatesTags: (_result, _error, { id }) => ['Stock', { type: 'StockFiles', id }],
    }),
    deleteStockFile: builder.mutation<void, { id: number; kind: number }>({
      query: ({ id, kind }) => ({ url: `${base}/stock/${id}/files/${kind}`, method: 'DELETE' }),
      extraOptions: once,
      invalidatesTags: (_result, _error, { id }) => ['Stock', { type: 'StockFiles', id }],
    }),
    // The file as an object URL that lives as long as something shows it.
    getStockFile: builder.query<string, { id: number; kind: number }>({
      query: ({ id, kind }) => ({ url: `${base}/stock/${id}/files/${kind}`, responseHandler: fileUrlOrProblem, timeout: LONG_TIMEOUT_MS }),
      extraOptions: once,
      keepUnusedDataFor: 0,
      providesTags: (_result, _error, { id }) => [{ type: 'StockFiles', id }],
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
    getStockFleetAssets: builder.query<StockFleetAssetPageDto, { search?: string; page: number }>({
      query: (params) => ({ url: `${base}/fleet-assets`, params }),
      providesTags: ['Assets'],
    }),
  }),
});

export const {
  useGetStockItemsQuery, useGetStockSummaryQuery, useLazyExportStockQuery, useGetStockItemQuery, useGetStockItemMovementsQuery, useGetStockAdjustmentsQuery,
  useCreateStockItemMutation, useUpdateStockItemMutation, useArchiveStockItemMutation, useAdjustStockItemMutation, useGetStockProductsQuery,
  useGetStockVendorsQuery, useGetStockLocationsQuery, useSaveStockLocationMutation, useSaveStockFileMutation, useDeleteStockFileMutation, useGetStockFileQuery,
  useGetStockFleetAssetsQuery,
} = stockApi;

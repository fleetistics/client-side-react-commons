import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { WorkOrderAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderAssetDto';
import type { WorkOrderCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderCreateDto';
import type { WorkOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderDto';
import type { WorkOrderExportDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderExportDto';
import type { WorkOrderImportResultDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderImportResultDto';
import type { WorkOrderImportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderImportRowDto';
import type { WorkOrderPageDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderPageDto';
import type { WorkOrderPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderPatchDto';
import type { WorkOrderPhotoDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderPhotoDto';
import type { WorkOrderRowDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderRowDto';
import type { WorkOrderSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderSummaryDto';

// api-server's WorkOrdersController (/api/fleet/work-orders): the maintenance orders of the caller's company (Fleet > Maintenance Order). Any member may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), AssetNotFound, AssetSold (errors.AssetId), AssigneeNotMember (errors.AssigneeUserId);
//   404 WorkOrderNotFound, AssetNotFound (the asset facts); 409 WorkOrderChanged (someone else saved since the Version was read). 401 is handled by the shared API layer.
// Photos: 400 PhotoRejected (errors.File), 404 PhotoNotFound / PhotoFileMissing, 409 TooManyPhotos, 503 PhotoStorageUnavailable.
// Every write reloads lists, counts, orders and asset facts, also after an error: the request may still have been saved.
const base = APP_CONFIG.BASE_API_URL + 'fleet/work-orders';

export type { WorkOrderAssetDto, WorkOrderCreateDto, WorkOrderDto, WorkOrderImportResultDto, WorkOrderImportRowDto, WorkOrderPageDto, WorkOrderPatchDto, WorkOrderPhotoDto, WorkOrderRowDto, WorkOrderSummaryDto };

export type WorkOrderSort = 'number' | 'asset' | 'title' | 'priority' | 'assignee' | 'source' | 'due' | 'status' | 'completed';
export type WorkOrderFilter = { search?: string; statusId?: number; priorityId?: number; sort: WorkOrderSort; descending: boolean; due?: 'risk' };

/** A picture becomes an object URL, so no image bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function pictureUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const workOrdersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page and the number of matching orders.
    getWorkOrders: builder.query<WorkOrderPageDto, Omit<WorkOrderFilter, 'sort'> & { sort: WorkOrderSort | 'open'; assetId?: number; page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['WorkOrders'],
    }),
    // 200: the count of every status.
    getWorkOrderSummary: builder.query<WorkOrderSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['WorkOrders'],
    }),
    // 200: all matching orders. Asked for each time it is used.
    exportWorkOrders: builder.query<WorkOrderExportDto, WorkOrderFilter>({
      query: (params) => ({ url: `${base}/export`, params }),
      keepUnusedDataFor: 0,
    }),
    // 200: the order and its Version.
    getWorkOrder: builder.query<WorkOrderDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['WorkOrders'],
    }),
    // 200: the asset's facts and orders.
    getWorkOrderAsset: builder.query<WorkOrderAssetDto, number>({
      query: (assetId) => ({ url: `${base}/assets/${assetId}` }),
      providesTags: ['WorkOrders'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createWorkOrder: builder.mutation<WorkOrderDto, WorkOrderCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['WorkOrders', 'ServiceSchedules'],
    }),
    // 200: only the fields sent change; Version is required.
    // `answeredAt` is taken when the answer arrives, before any reload it causes can start: a read that started earlier may not hold the change.
    patchWorkOrder: builder.mutation<WorkOrderDto & { answeredAt: number }, { id: number; patch: WorkOrderPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      transformResponse: (order: WorkOrderDto) => ({ ...order, answeredAt: Date.now() }),
      invalidatesTags: ['WorkOrders', 'ServiceSchedules'],
    }),
    // 200: how many rows were added and why the others were not. [Idempotent].
    importWorkOrders: builder.mutation<WorkOrderImportResultDto, { rows: WorkOrderImportRowDto[]; key: string }>({
      query: ({ rows, key }) => ({ url: `${base}/import`, method: 'POST', body: { Rows: rows }, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['WorkOrders', 'ServiceSchedules'],
    }),
    // 201: one picture (PNG, JPG or WebP, at most 10 MB). [Idempotent]. The order's Version does not change.
    addWorkOrderPhoto: builder.mutation<WorkOrderPhotoDto, { orderId: number; file: File; key: string }>({
      query: ({ orderId, file, key }) => {
        const body = new FormData();
        body.append('File', file);
        return { url: `${base}/${orderId}/photos`, method: 'POST', body, headers: { 'Idempotency-Key': key } };
      },
      invalidatesTags: ['WorkOrders'],
    }),
    // 204.
    removeWorkOrderPhoto: builder.mutation<void, { orderId: number; photoId: number }>({
      query: ({ orderId, photoId }) => ({ url: `${base}/${orderId}/photos/${photoId}`, method: 'DELETE' }),
      invalidatesTags: ['WorkOrders'],
    }),
    // 200: the stored JPEG, as an object URL that lives as long as something shows it. It has no tag: a stored photo never changes.
    getWorkOrderPhoto: builder.query<string, { orderId: number; photoId: number }>({
      query: ({ orderId, photoId }) => ({ url: `${base}/${orderId}/photos/${photoId}`, responseHandler: pictureUrlOrProblem }),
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
  }),
});

export const {
  useGetWorkOrdersQuery, useGetWorkOrderSummaryQuery, useLazyExportWorkOrdersQuery, useGetWorkOrderQuery, useGetWorkOrderAssetQuery,
  useCreateWorkOrderMutation, usePatchWorkOrderMutation, useImportWorkOrdersMutation,
  useAddWorkOrderPhotoMutation, useRemoveWorkOrderPhotoMutation, useGetWorkOrderPhotoQuery,
} = workOrdersApi;

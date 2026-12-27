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
import type { WorkOrderRowDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderRowDto';
import type { WorkOrderSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderSummaryDto';

// api-server's WorkOrdersController (/api/fleet/work-orders): the maintenance orders of the caller's company (Fleet > Maintenance Order). Any member may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), AssetNotFound, AssetSold (errors.AssetId), AssigneeNotMember (errors.AssigneeUserId);
//   404 WorkOrderNotFound, AssetNotFound (the asset facts); 409 WorkOrderChanged (someone else saved since the Version was read). 401 is handled by the shared API layer.
// Every write reloads lists, counts, orders and asset facts, also after an error: the request may still have been saved.
const base = APP_CONFIG.BASE_API_URL + 'fleet/work-orders';

export type { WorkOrderAssetDto, WorkOrderCreateDto, WorkOrderDto, WorkOrderImportResultDto, WorkOrderImportRowDto, WorkOrderPageDto, WorkOrderPatchDto, WorkOrderRowDto, WorkOrderSummaryDto };

export type WorkOrderSort = 'number' | 'asset' | 'title' | 'priority' | 'assignee' | 'source' | 'due' | 'status';
export type WorkOrderFilter = { search?: string; statusId?: number; sort: WorkOrderSort; descending: boolean };

export const workOrdersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page and the number of matching orders.
    getWorkOrders: builder.query<WorkOrderPageDto, WorkOrderFilter & { page: number; pageSize: number }>({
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
      invalidatesTags: ['WorkOrders'],
    }),
    // 200: only the fields sent change; Version is required.
    patchWorkOrder: builder.mutation<WorkOrderDto, { id: number; patch: WorkOrderPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: ['WorkOrders'],
    }),
    // 200: how many rows were added and why the others were not. [Idempotent].
    importWorkOrders: builder.mutation<WorkOrderImportResultDto, { rows: WorkOrderImportRowDto[]; key: string }>({
      query: ({ rows, key }) => ({ url: `${base}/import`, method: 'POST', body: { Rows: rows }, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['WorkOrders'],
    }),
  }),
});

export const {
  useGetWorkOrdersQuery, useGetWorkOrderSummaryQuery, useLazyExportWorkOrdersQuery, useGetWorkOrderQuery, useGetWorkOrderAssetQuery,
  useCreateWorkOrderMutation, usePatchWorkOrderMutation, useImportWorkOrdersMutation,
} = workOrdersApi;

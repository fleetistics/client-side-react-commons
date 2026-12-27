import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MaintenanceAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceAssetDto';
import type { MaintenanceAssetsDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceAssetsDto';
import type { MaintenanceDashboardDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceDashboardDto';
import type { MaintenanceFiguresDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceFiguresDto';
import type { MaintenanceReportDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceReportDto';
import type { ServiceOrderOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceOrderOptionsDto';
import type { ServiceScheduleCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceScheduleCreateDto';
import type { ServiceScheduleDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceScheduleDto';
import type { ServiceScheduleExportDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceScheduleExportDto';
import type { ServiceSchedulePageDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceSchedulePageDto';
import type { ServiceSchedulePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceSchedulePatchDto';
import type { ServiceScheduleRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ServiceScheduleRowDto';
import type { WorkOrderDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderDto';
import type { WorkOrderFromServicesDto } from '@/client-side.Commons/dataLayer/open-api/models/WorkOrderFromServicesDto';

// api-server's ServiceSchedulesController, MaintenanceController and the from-services action of WorkOrdersController (Fleet > Maintenance). Any member may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), AssetNotFound, AssetSold (errors.AssetId); ServiceScheduleNotFound, ServicesOfDifferentAssets, ServiceInactive
//   (errors.ScheduleIds), OrderCannotBeArchived (errors.Archive);
//   404 ServiceScheduleNotFound; 409 ServiceScheduleChanged, ServiceAlreadyOrdered, ServiceInactive, WorkOrderChanged.
// Schedules and orders show each other, so every write of one reloads both, also after an error: the request may still have been saved.
const base = APP_CONFIG.BASE_API_URL + 'fleet/service-schedules';
const maintenance = APP_CONFIG.BASE_API_URL + 'fleet/maintenance';

export type { MaintenanceAssetDto, MaintenanceAssetsDto, MaintenanceDashboardDto, MaintenanceFiguresDto, MaintenanceReportDto, ServiceOrderOptionsDto, ServiceScheduleCreateDto, ServiceScheduleDto, ServiceSchedulePageDto, ServiceSchedulePatchDto, ServiceScheduleRowDto, WorkOrderFromServicesDto };

export type ServiceScheduleView = 'pending' | 'ordered' | 'inactive';
export type ServiceScheduleSort = 'due' | 'number' | 'asset' | 'task' | 'trigger' | 'priority';
export type ServiceScheduleFilter = { view: ServiceScheduleView; due?: 'overdue' | 'week'; search?: string; sort: ServiceScheduleSort; descending: boolean };

export const maintenanceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page, the number of matching schedules and the pending counts.
    getServiceSchedules: builder.query<ServiceSchedulePageDto, ServiceScheduleFilter & { page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['ServiceSchedules'],
    }),
    // 200: all matching schedules. Asked for each time it is used.
    exportServiceSchedules: builder.query<ServiceScheduleExportDto, ServiceScheduleFilter>({
      query: (params) => ({ url: `${base}/export`, params }),
      keepUnusedDataFor: 0,
    }),
    // 200: the stored fields and the Version.
    getServiceSchedule: builder.query<ServiceScheduleDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['ServiceSchedules'],
    }),
    // 200: what Generate Order offers.
    getServiceOrderOptions: builder.query<ServiceOrderOptionsDto, number>({
      query: (id) => ({ url: `${base}/${id}/order-options` }),
      providesTags: ['ServiceSchedules'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createServiceSchedule: builder.mutation<ServiceScheduleDto, ServiceScheduleCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['ServiceSchedules', 'WorkOrders'],
    }),
    // 200: only the fields sent change; Version is required.
    patchServiceSchedule: builder.mutation<ServiceScheduleDto, { id: number; patch: ServiceSchedulePatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: ['ServiceSchedules', 'WorkOrders'],
    }),
    // 201: one order for the services; the listed orders are archived with it. [Idempotent].
    createWorkOrderFromServices: builder.mutation<WorkOrderDto, WorkOrderFromServicesDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: `${APP_CONFIG.BASE_API_URL}fleet/work-orders/from-services`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['ServiceSchedules', 'WorkOrders'],
    }),
    // 200: the four dashboard figures.
    getMaintenanceDashboard: builder.query<MaintenanceDashboardDto, void>({
      query: () => ({ url: `${maintenance}/dashboard` }),
      providesTags: ['ServiceSchedules', 'WorkOrders'],
    }),
    // 200: every asset that is not Sold.
    getMaintenanceAssets: builder.query<MaintenanceAssetsDto, void>({
      query: () => ({ url: `${maintenance}/assets` }),
      providesTags: ['WorkOrders'],
    }),
    // 200: the report of the last 30 days.
    getMaintenanceReport: builder.query<MaintenanceReportDto, void>({
      query: () => ({ url: `${maintenance}/report` }),
      providesTags: ['WorkOrders'],
    }),
  }),
});

export const {
  useGetServiceSchedulesQuery, useLazyExportServiceSchedulesQuery, useGetServiceScheduleQuery, useGetServiceOrderOptionsQuery,
  useCreateServiceScheduleMutation, usePatchServiceScheduleMutation, useCreateWorkOrderFromServicesMutation,
  useGetMaintenanceDashboardQuery, useGetMaintenanceAssetsQuery, useGetMaintenanceReportQuery,
} = maintenanceApi;

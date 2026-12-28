import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FreeTimeDto } from '@/client-side.Commons/dataLayer/open-api/models/FreeTimeDto';
import type { MaintenanceStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/MaintenanceStatusDto';
import type { OpenOrderPageDto } from '@/client-side.Commons/dataLayer/open-api/models/OpenOrderPageDto';
import type { OpenOrderRowDto } from '@/client-side.Commons/dataLayer/open-api/models/OpenOrderRowDto';
import type { OutOfServiceReportDto } from '@/client-side.Commons/dataLayer/open-api/models/OutOfServiceReportDto';
import type { OutOfServiceRowDto } from '@/client-side.Commons/dataLayer/open-api/models/OutOfServiceRowDto';
import type { OwnershipReportDto } from '@/client-side.Commons/dataLayer/open-api/models/OwnershipReportDto';
import type { OwnershipRowDto } from '@/client-side.Commons/dataLayer/open-api/models/OwnershipRowDto';
import type { ProductivityReportDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductivityReportDto';
import type { ProductivityRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ProductivityRowDto';
import type { RepairRowDto } from '@/client-side.Commons/dataLayer/open-api/models/RepairRowDto';
import type { RepairSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/RepairSummaryDto';
import type { ScheduleDto } from '@/client-side.Commons/dataLayer/open-api/models/ScheduleDto';
import type { ScheduleTechnicianDto } from '@/client-side.Commons/dataLayer/open-api/models/ScheduleTechnicianDto';
import type { TechnicianDto } from '@/client-side.Commons/dataLayer/open-api/models/TechnicianDto';
import type { TechnicianListDto } from '@/client-side.Commons/dataLayer/open-api/models/TechnicianListDto';
import type { TechnicianRowDto } from '@/client-side.Commons/dataLayer/open-api/models/TechnicianRowDto';
import type { TechnicianSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/TechnicianSaveDto';

export type { TechnicianListDto, TechnicianRowDto, TechnicianDto, TechnicianSaveDto, ProductivityReportDto, ProductivityRowDto, OwnershipReportDto, OwnershipRowDto, OutOfServiceReportDto, OutOfServiceRowDto, RepairSummaryDto, RepairRowDto, MaintenanceStatusDto, OpenOrderPageDto, OpenOrderRowDto, ScheduleDto, ScheduleTechnicianDto, FreeTimeDto };

export type ReportPeriod = 'thisMonth' | 'lastMonth' | 'quarter' | 'year';
export type OpenOrderFilter = { search?: string; sort: string; descending: boolean; assigneeUserId?: number };

// api-server's TechniciansController (/api/fleet/technicians): the roster, profiles, reports and free times of the caller's company. Any member may call.
// Errors: 400 ValidationFailed (errors.<field>), 404 TechnicianNotFound, 409 TechnicianChanged.
const base = APP_CONFIG.BASE_API_URL + 'fleet/technicians';
const once = { retryCondition: () => false };
// A saved order changes every figure.
const read = ['Technicians', 'WorkOrders'] as const;

export const techniciansApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTechnicians: builder.query<TechnicianListDto, void>({
      query: () => ({ url: base }),
      providesTags: [...read, { type: 'OrgAssignments', id: 'LIST' }],
    }),
    getTechnician: builder.query<TechnicianDto, number>({
      query: (userId) => ({ url: `${base}/${userId}` }),
      providesTags: ['Technicians'],
      keepUnusedDataFor: 0,
    }),
    saveTechnician: builder.mutation<TechnicianDto, { userId: number; body: TechnicianSaveDto }>({
      query: ({ userId, body }) => ({ url: `${base}/${userId}`, method: 'PUT', body }),
      extraOptions: once,
      // Also after an error: the request may still have been saved.
      invalidatesTags: ['Technicians'],
    }),
    getProductivity: builder.query<ProductivityReportDto, ReportPeriod>({
      query: (period) => ({ url: `${base}/reports/productivity`, params: { period } }),
      providesTags: [...read],
    }),
    getCostOfOwnership: builder.query<OwnershipReportDto, void>({
      query: () => ({ url: `${base}/reports/cost-of-ownership` }),
      providesTags: [...read, { type: 'Assets', id: 'LIST' }],
    }),
    getOutOfService: builder.query<OutOfServiceReportDto, void>({
      query: () => ({ url: `${base}/reports/out-of-service` }),
      providesTags: [...read],
    }),
    getRepairSummary: builder.query<RepairSummaryDto, ReportPeriod>({
      query: (period) => ({ url: `${base}/reports/repair-summary`, params: { period } }),
      providesTags: [...read],
    }),
    getMaintenanceStatus: builder.query<MaintenanceStatusDto, ReportPeriod>({
      query: (period) => ({ url: `${base}/reports/maintenance-status`, params: { period } }),
      providesTags: [...read],
    }),
    getTechnicianOpenOrders: builder.query<OpenOrderPageDto, OpenOrderFilter & { page: number }>({
      query: (params) => ({ url: `${base}/open-orders`, params }),
      providesTags: [...read],
    }),
    // 200: all matching orders. Asked for each time it is used.
    exportTechnicianOpenOrders: builder.query<OpenOrderPageDto, OpenOrderFilter>({
      query: (params) => ({ url: `${base}/open-orders/export`, params }),
      keepUnusedDataFor: 0,
    }),
    getTechnicianSchedule: builder.query<ScheduleDto, { categoryId?: number; orderId?: number }>({
      query: (params) => ({ url: `${base}/schedule`, params }),
      providesTags: [...read],
    }),
  }),
});

export const {
  useGetTechniciansQuery, useGetTechnicianQuery, useSaveTechnicianMutation, useGetProductivityQuery, useGetCostOfOwnershipQuery, useGetOutOfServiceQuery, useGetRepairSummaryQuery,
  useGetMaintenanceStatusQuery, useGetTechnicianOpenOrdersQuery, useLazyExportTechnicianOpenOrdersQuery, useGetTechnicianScheduleQuery,
} = techniciansApi;

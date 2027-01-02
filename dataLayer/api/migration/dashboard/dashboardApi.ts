import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { DashboardAgingDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardAgingDto';
import type { DashboardCountDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardCountDto';
import type { DashboardGrowthDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardGrowthDto';
import type { DashboardJobDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardJobDto';
import type { DashboardJobPageDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardJobPageDto';
import type { DashboardLayoutDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardLayoutDto';
import type { DashboardMonthDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardMonthDto';
import type { DashboardNamedDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardNamedDto';
import type { DashboardRevenueDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardRevenueDto';
import type { DashboardTimeDayDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardTimeDayDto';
import type { DashboardTimeDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardTimeDto';
import type { DashboardTimeOutDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardTimeOutDto';
import type { DashboardTimePersonDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardTimePersonDto';
import type { DashboardTimeRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardTimeRequestDto';
import type { DashboardWeekDto } from '@/client-side.Commons/dataLayer/open-api/models/DashboardWeekDto';
import type { LifecycleAgeDto } from '@/client-side.Commons/dataLayer/open-api/models/LifecycleAgeDto';
import type { LifecycleAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/LifecycleAssetDto';
import type { LifecycleDto } from '@/client-side.Commons/dataLayer/open-api/models/LifecycleDto';
import type { LifecyclePageDto } from '@/client-side.Commons/dataLayer/open-api/models/LifecyclePageDto';

// api-server's DashboardController (/api/dashboard): the caller's saved layouts and the figures no other page's endpoint gives.
const base = APP_CONFIG.BASE_API_URL + 'dashboard';
const TAG = 'DashboardLayouts';

export type DashboardLayout = Required<DashboardLayoutDto>;
export type DashboardCount = Required<DashboardCountDto>;
export type DashboardNamed = Required<DashboardNamedDto>;
export type DashboardMonth = Required<DashboardMonthDto>;
export type DashboardTimePerson = Required<DashboardTimePersonDto>;
export type DashboardTimeRequest = Required<DashboardTimeRequestDto>;
export type DashboardTimeDay = Omit<Required<DashboardTimeDayDto>, 'Out'> & { Out: Required<DashboardTimeOutDto>[] };
export type DashboardTime = Omit<Required<DashboardTimeDto>, 'People' | 'Availability' | 'Upcoming' | 'Waiting'> &
  { People: DashboardTimePerson[]; Availability: DashboardTimeDay[]; Upcoming: DashboardTimeRequest[]; Waiting: DashboardTimeRequest[] };
export type DashboardAssets = { Statuses: DashboardCount[] };
export type Lifecycle = Omit<Required<LifecycleDto>, 'AverageAgeYears' | 'Ages' | 'ShareUsed'> & Pick<LifecycleDto, 'AverageAgeYears'> & { Ages: LifecycleAgeDto[]; ShareUsed: DashboardNamed[] };
export type LifecycleAsset = LifecycleAssetDto;
export type LifecyclePage = Omit<Required<LifecyclePageDto>, 'Items'> & { Items: LifecycleAsset[] };
export type LifecycleFilter = 'all' | 'target' | 'due' | 'soon' | 'unknown-age' | `age-${number}`;
export type DashboardJob = DashboardJobDto;
export type DashboardJobs = { Steps: DashboardCount[]; Kinds: DashboardCount[]; Customers: DashboardNamed[]; Upcoming: DashboardJob[]; UpcomingTotal: number };
export type DashboardJobPage = Omit<Required<DashboardJobPageDto>, 'Items'> & { Items: DashboardJob[] };
export type DashboardJobListArg = { step?: number; kind?: number; customer?: string; upcoming?: boolean; group?: string; page: number };
export type DashboardJobProgress = { Weeks: Required<DashboardWeekDto>[]; People: DashboardNamed[]; From: string; Today: string };
export type DashboardStock = { Statuses: DashboardCount[]; HighestValue: DashboardNamed[] };
export type DashboardAging = Omit<Required<DashboardAgingDto>, 'Accounts'> & { Accounts: DashboardNamed[] };
export type DashboardInvoiced = { Months: DashboardMonth[] };
export type DashboardRevenue = Omit<Required<DashboardRevenueDto>, 'MrrChangePercent' | 'Trend' | 'Products' | 'TopAccounts' | 'Growth'> & Pick<DashboardRevenueDto, 'MrrChangePercent'> & {
  Trend: DashboardMonth[]; Products: DashboardNamed[]; TopAccounts: DashboardNamed[]; Growth: Required<DashboardGrowthDto>[];
};


export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardLayouts: builder.query<DashboardLayout[], void>({ query: () => ({ url: `${base}/layouts` }), providesTags: [TAG] }),
    // 400 `ValidationFailed` with the field; 404 `DashboardNotFound`. The last save wins.
    saveDashboardLayout: builder.mutation<DashboardLayout, DashboardLayout>({
      query: ({ Dashboard, ...body }) => ({ url: `${base}/layouts/${Dashboard}`, method: 'PUT', body }),
      invalidatesTags: [TAG],
    }),
    resetDashboardLayout: builder.mutation<void, string>({ query: (dashboard) => ({ url: `${base}/layouts/${dashboard}`, method: 'DELETE' }), invalidatesTags: [TAG] }),
    getDashboardTime: builder.query<DashboardTime, { days: number }>({ query: (params) => ({ url: `${base}/time`, params }) }),
    getDashboardAssets: builder.query<DashboardAssets, void>({ query: () => ({ url: `${base}/assets` }) }),
    getDashboardLifecycle: builder.query<Lifecycle, void>({ query: () => ({ url: `${base}/lifecycle` }) }),
    getDashboardLifecycleAssets: builder.query<LifecyclePage, { filter: LifecycleFilter; page: number }>({ query: (params) => ({ url: `${base}/lifecycle/assets`, params }) }),
    getDashboardJobs: builder.query<DashboardJobs, void>({ query: () => ({ url: `${base}/jobs` }) }),
    getDashboardJobList: builder.query<DashboardJobPage, DashboardJobListArg>({ query: (params) => ({ url: `${base}/jobs/list`, params }) }),
    getDashboardJobProgress: builder.query<DashboardJobProgress, void>({ query: () => ({ url: `${base}/job-progress` }) }),
    getDashboardStock: builder.query<DashboardStock, void>({ query: () => ({ url: `${base}/stock` }) }),
    getDashboardAging: builder.query<DashboardAging, void>({ query: () => ({ url: `${base}/aging` }) }),
    getDashboardInvoiced: builder.query<DashboardInvoiced, void>({ query: () => ({ url: `${base}/invoiced` }) }),
    getDashboardRevenue: builder.query<DashboardRevenue, void>({ query: () => ({ url: `${base}/revenue` }) }),
  }),
});

export const {
  useGetDashboardLayoutsQuery, useSaveDashboardLayoutMutation, useResetDashboardLayoutMutation, useGetDashboardAssetsQuery, useGetDashboardLifecycleQuery,
  useGetDashboardLifecycleAssetsQuery, useGetDashboardJobsQuery, useGetDashboardJobListQuery, useGetDashboardJobProgressQuery, useGetDashboardStockQuery,
  useGetDashboardTimeQuery, useGetDashboardAgingQuery, useGetDashboardInvoicedQuery, useGetDashboardRevenueQuery,
} = dashboardApi;

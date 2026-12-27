import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { HomeActivityCountsDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeActivityCountsDto';
import type { HomeActivityDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeActivityDto';
import type { HomeAppointmentCountsDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeAppointmentCountsDto';
import type { HomeJobCountsDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeJobCountsDto';
import type { HomeJobDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeJobDto';
import type { HomeLayoutDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeLayoutDto';
import type { HomeStepCountsDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeStepCountsDto';
import type { HomeStepDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeStepDto';
import type { HomeStepPageDto } from '@/client-side.Commons/dataLayer/open-api/models/HomeStepPageDto';
import type { JobQuoteRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteRowDto';
import type { JobRequestRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobRequestRowDto';

// api-server's HomeController (/api/home): the caller's arrangement, the first rows and counts no other page's endpoint gives, and the next steps.
const base = APP_CONFIG.BASE_API_URL + 'home';
const ACTIVITIES = { type: 'Activities', id: 'ALL' } as const;
const INVOICES = { type: 'Invoices', id: 'LIST' } as const;

export type HomeLayout = Required<HomeLayoutDto>;
export type HomeRequest = JobRequestRowDto;
export type HomeQuote = JobQuoteRowDto;
export type HomeJobCounts = Required<HomeJobCountsDto>;
export type HomeJob = HomeJobDto;
export type HomeAppointmentCounts = Required<HomeAppointmentCountsDto>;
export type HomeActivityCounts = Required<HomeActivityCountsDto>;
export type HomeActivity = HomeActivityDto;
export type HomeStepCounts = Required<HomeStepCountsDto>;
export type HomeStep = HomeStepDto;
export type HomeStepPage = Omit<Required<HomeStepPageDto>, 'Items'> & { Items: HomeStep[] };
export type HomeStepKind = 'assessment' | 'invoice' | 'hold';

/** The kinds as repeated `kinds=` parameters. */
const query = (kinds: HomeStepKind[], page?: number) =>
  new URLSearchParams([...kinds.map((k) => ['kinds', k]), ...(page ? [['page', String(page)]] : [])]).toString();

export const homeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getHomeLayout: builder.query<HomeLayout, void>({ query: () => ({ url: `${base}/layout` }), providesTags: ['HomeLayout'] }),
    // 400 `ValidationFailed` with the field. The last save wins.
    saveHomeLayout: builder.mutation<HomeLayout, HomeLayout>({ query: (body) => ({ url: `${base}/layout`, method: 'PUT', body }), invalidatesTags: ['HomeLayout'] }),
    getHomeRequests: builder.query<HomeRequest[], void>({ query: () => ({ url: `${base}/requests` }), providesTags: ['JobRequests', 'Jobs', 'JobQuotes'] }),
    getHomeQuotes: builder.query<HomeQuote[], void>({ query: () => ({ url: `${base}/quotes` }), providesTags: ['JobQuotes', 'Jobs'] }),
    getHomeJobCounts: builder.query<HomeJobCounts, void>({ query: () => ({ url: `${base}/jobs/count` }), providesTags: ['Jobs', INVOICES] }),
    getHomeJobs: builder.query<HomeJob[], void>({ query: () => ({ url: `${base}/jobs` }), providesTags: ['Jobs', INVOICES] }),
    getHomeAppointmentCounts: builder.query<HomeAppointmentCounts, void>({ query: () => ({ url: `${base}/appointments/count` }), providesTags: ['Jobs'] }),
    getHomeActivityCounts: builder.query<HomeActivityCounts, void>({ query: () => ({ url: `${base}/activities/count` }), providesTags: [ACTIVITIES] }),
    getHomeActivities: builder.query<HomeActivity[], void>({ query: () => ({ url: `${base}/activities` }), providesTags: [ACTIVITIES] }),
    getHomeStepCounts: builder.query<HomeStepCounts, HomeStepKind[]>({
      query: (kinds) => ({ url: `${base}/steps/count?${query(kinds)}` }), providesTags: ['HomeSteps', 'Jobs', 'JobRequests', INVOICES],
    }),
    getHomeSteps: builder.query<HomeStepPage, { kinds: HomeStepKind[]; page: number }>({
      query: ({ kinds, page }) => ({ url: `${base}/steps?${query(kinds, page)}` }), providesTags: ['HomeSteps', 'Jobs', 'JobRequests', INVOICES],
    }),
    // 404 `StepNotFound`; 409 `StepChanged`, after which the list loads again as after a success.
    dismissHomeStep: builder.mutation<void, { kind: string; recordId: number; version: number; invoiceCount: number }>({
      query: ({ kind, recordId, version, invoiceCount }) => ({ url: `${base}/steps/${kind}/${recordId}/dismiss`, method: 'PUT', body: { Version: version, InvoiceCount: invoiceCount } }),
      invalidatesTags: ['HomeSteps'],
    }),
    restoreHomeSteps: builder.mutation<void, HomeStepKind[]>({ query: (kinds) => ({ url: `${base}/steps/dismissed?${query(kinds)}`, method: 'DELETE' }), invalidatesTags: ['HomeSteps'] }),
  }),
});

export const {
  useGetHomeLayoutQuery, useSaveHomeLayoutMutation, useGetHomeRequestsQuery, useGetHomeQuotesQuery, useGetHomeJobCountsQuery, useGetHomeJobsQuery,
  useGetHomeAppointmentCountsQuery, useGetHomeActivityCountsQuery, useGetHomeActivitiesQuery, useGetHomeStepCountsQuery, useGetHomeStepsQuery,
  useDismissHomeStepMutation, useRestoreHomeStepsMutation,
} = homeApi;

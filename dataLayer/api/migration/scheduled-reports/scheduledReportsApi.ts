import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ReportMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportMemberDto';
import type { ReportRunDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportRunDto';
import type { ReportRunPageDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportRunPageDto';
import type { ReportRunRecipientDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportRunRecipientDto';
import type { ReportRunRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportRunRowDto';
import type { ReportScheduleDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportScheduleDto';
import type { ReportSchedulePageDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportSchedulePageDto';
import type { ReportScheduleRecipientDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportScheduleRecipientDto';
import type { ReportScheduleSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportScheduleSaveDto';
import type { ScheduledReportKindDto } from '@/client-side.Commons/dataLayer/open-api/models/ScheduledReportKindDto';
import type { ScheduledReportOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/ScheduledReportOptionsDto';
import type { ScheduledReportSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/ScheduledReportSummaryDto';

// api-server's ScheduledReportsController (/api/scheduled-reports): the report schedules and runs of the caller's company. Any member may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>); 404 ScheduleNotFound, RunNotFound, FileMissing; 409 ScheduleChanged, TooManySchedules,
//   PortalAddressMissing; 503 FileStorageUnavailable.
// NextRun, PlannedTime, FinishedDate and EmailDate are unix seconds; StartDate, FromDate and ToDate are days of the company, "YYYY-MM-DD".
const base = APP_CONFIG.BASE_API_URL + 'scheduled-reports';

export type {
  ReportMemberDto, ReportRunDto, ReportRunPageDto, ReportRunRecipientDto, ReportRunRowDto, ReportScheduleDto, ReportSchedulePageDto, ReportScheduleRecipientDto,
  ReportScheduleSaveDto, ScheduledReportKindDto, ScheduledReportOptionsDto, ScheduledReportSummaryDto,
};

const TAG = 'ScheduledReports' as const;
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

export const scheduledReportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getScheduledReportOptions: builder.query<ScheduledReportOptionsDto, void>({
      query: () => ({ url: `${base}/options` }),
      providesTags: [TAG],
    }),
    getScheduledReportMembers: builder.query<ReportMemberDto[], { search?: string }>({
      query: (params) => ({ url: `${base}/members`, params }),
    }),
    getScheduledReportSummary: builder.query<ScheduledReportSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: [TAG],
    }),
    getReportSchedules: builder.query<ReportSchedulePageDto, { search?: string; page: number; show?: 'active' | 'due' }>({
      query: (params) => ({ url: base, params }),
      providesTags: [TAG],
    }),
    getReportSchedule: builder.query<ReportScheduleDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: [TAG],
    }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createReportSchedule: builder.mutation<ReportScheduleDto, { body: ReportScheduleSaveDto; key: string }>({
      query: ({ body, key }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    updateReportSchedule: builder.mutation<ReportScheduleDto, { id: number; body: ReportScheduleSaveDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    pauseReportSchedule: builder.mutation<ReportScheduleDto, number>({
      query: (id) => ({ url: `${base}/${id}/pause`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    resumeReportSchedule: builder.mutation<ReportScheduleDto, { id: number; startDate?: string }>({
      query: ({ id, startDate }) => ({ url: `${base}/${id}/resume`, method: 'POST', body: { StartDate: startDate } }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    deleteReportSchedule: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    // [Idempotent], as create.
    sendReportNow: builder.mutation<ReportRunDto, { id: number; key: string }>({
      query: ({ id, key }) => ({ url: `${base}/${id}/send-now`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [TAG],
    }),
    getReportRuns: builder.query<ReportRunPageDto, { scheduleId?: number; page: number }>({
      query: (params) => ({ url: `${base}/runs`, params }),
      providesTags: [TAG],
    }),
    getReportRun: builder.query<ReportRunDto, number>({
      query: (id) => ({ url: `${base}/runs/${id}` }),
      providesTags: [TAG],
    }),
    // The object URL of the file; revoked when the entry goes.
    getReportRunFile: builder.query<string, number>({
      query: (id) => ({ url: `${base}/runs/${id}/file`, responseHandler: fileUrlOrProblem, timeout: 10 * 60 * 1000 }),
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
  }),
});

export const {
  useGetScheduledReportOptionsQuery, useGetScheduledReportMembersQuery, useGetScheduledReportSummaryQuery, useGetReportSchedulesQuery, useGetReportScheduleQuery,
  useCreateReportScheduleMutation, useUpdateReportScheduleMutation, usePauseReportScheduleMutation, useResumeReportScheduleMutation, useDeleteReportScheduleMutation,
  useSendReportNowMutation, useGetReportRunsQuery, useGetReportRunQuery, useLazyGetReportRunFileQuery,
} = scheduledReportsApi;

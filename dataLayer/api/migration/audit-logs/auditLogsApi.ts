import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AuditLogCategoryDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogCategoryDto';
import type { AuditLogFiltersDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogFiltersDto';
import type { AuditLogPageDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogPageDto';
import type { AuditLogRowDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogRowDto';
import type { AuditLogSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogSummaryDto';
import type { AuditLogUserDto } from '@/client-side.Commons/dataLayer/open-api/models/AuditLogUserDto';

// api-server's AuditLogsController (/api/audit-logs): the read-only audit trail, scoped to the token's company (a SiteOwner company also sees System events), last 90 days.
// Errors are ProblemDetails (code in brackets): 400 InvalidDateRange | ValidationFailed (field errors Page, PageSize). 401 is handled by the shared API layer.
// Timestamps are Unix seconds (UTC); DateFrom/DateTo are calendar days (yyyy-MM-dd) in the company time zone, inclusive.
const base = APP_CONFIG.BASE_API_URL + 'audit-logs';
const TAG = { type: 'AuditLogs' } as const;

export type { AuditLogCategoryDto, AuditLogFiltersDto, AuditLogPageDto, AuditLogRowDto, AuditLogSummaryDto, AuditLogUserDto };

/** The filters shared by the list and the CSV. Empty values are left out of the request. */
export type AuditLogFilterArg = { Search?: string; CategoryId?: number; UserId?: number; DateFrom?: string; DateTo?: string };
export type AuditLogListArg = AuditLogFilterArg & { Page: number; PageSize: number };
export type AuditLogCsvFile = { text: string; fileName: string };

export const auditLogsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page, newest first, with the total the filters match and the first day of the 90-day window.
    getAuditLogs: builder.query<AuditLogPageDto, AuditLogListArg>({
      query: (params) => ({ url: base, params }),
      providesTags: [TAG],
    }),
    // 200: the five tiles for the whole window (filters do not change them).
    getAuditLogSummary: builder.query<AuditLogSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: [TAG],
    }),
    // 200: the categories and the people for the filter drop-downs.
    getAuditLogFilters: builder.query<AuditLogFiltersDto, void>({
      query: () => ({ url: `${base}/filters` }),
      providesTags: [TAG],
    }),
    // 200: every matching event (at most 10,000) as a CSV file (text/csv), read as text with the server's file name. No tag: run it through `.unwrap()` and show failures with the error helpers.
    exportAuditLogs: builder.query<AuditLogCsvFile, AuditLogFilterArg>({
      query: (params) => ({
        url: `${base}/export`,
        params,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'audit-log.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as AuditLogCsvFile,
    }),
  }),
});

export const { useGetAuditLogsQuery, useGetAuditLogSummaryQuery, useGetAuditLogFiltersQuery, useLazyExportAuditLogsQuery } = auditLogsApi;

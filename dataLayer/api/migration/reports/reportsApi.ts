import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ReportCellDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportCellDto';
import type { ReportColumnDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportColumnDto';
import type { ReportFigureDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportFigureDto';
import type { ReportGroupDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportGroupDto';
import type { ReportNoteDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportNoteDto';
import type { ReportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportRowDto';
import type { ReportTableDto } from '@/client-side.Commons/dataLayer/open-api/models/ReportTableDto';
import type { TcoCellDto } from '@/client-side.Commons/dataLayer/open-api/models/TcoCellDto';
import type { TcoReportDto } from '@/client-side.Commons/dataLayer/open-api/models/TcoReportDto';
import type { TcoRowDto } from '@/client-side.Commons/dataLayer/open-api/models/TcoRowDto';
import type { TcoSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/TcoSummaryDto';

// api-server's ReportsController (/api/reports/{report}): one table form for every report of the company. Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>), TooManyRows;
// 404 ReportNotFound. A cell has one of Text, Number, Date (yyyy-MM-dd) or Time (unix seconds), or none.
const base = APP_CONFIG.BASE_API_URL + 'reports';

type Optional<T, K extends keyof T> = Required<Omit<T, K>> & Pick<T, K>;
export type ReportCell = ReportCellDto;
export type ReportColumn = Required<ReportColumnDto>;
export type ReportRow = { Id: string; Address?: ReportRowDto['Address']; Cells: ReportCell[] };
/** Value is absent when there is nothing to average or take the longest of. */
export type ReportFigure = Optional<ReportFigureDto, 'Value' | 'Address' | 'Key'>;
export type ReportNote = Optional<ReportNoteDto, 'Address'>;
export type ReportGroup = Required<ReportGroupDto>;
export type ReportTable = Pick<ReportTableDto, 'From' | 'To'> & {
  Columns: ReportColumn[]; Rows: ReportRow[]; Totals: ReportCell[]; Figures: ReportFigure[]; ByAsset?: ReportGroup[]; Notes: ReportNote[];
  Total: number; TotalMatching: number; PageSize: number; AsOf: number; TimeZoneId: string;
};

export type ReportFilterArgs = { report: string; from?: string; to?: string; search?: string; sort?: string; descending?: boolean; filter?: string; orgUnitId?: number };
/** Total Cost of Ownership by month. IncludePurchase is on unless false; figure keeps only the assets that have it. */
export type TcoReportArgs = { from?: string; to?: string; search?: string; includePurchase?: boolean; figure?: 'distance' | 'engine'; orgUnitId?: number };
export type { TcoCellDto, TcoReportDto, TcoRowDto, TcoSummaryDto };
export type ReportCsvFile = { text: string; fileName: string };

const once = { retryCondition: () => false };
/** A whole report may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 2 * 60 * 1000;

const params = ({ from, to, search, sort, descending, filter, orgUnitId }: ReportFilterArgs) => ({
  ...(from ? { from } : {}), ...(to ? { to } : {}), ...(search ? { search } : {}), ...(sort ? { sort, descending: !!descending } : {}), ...(filter ? { filter } : {}), ...(orgUnitId ? { orgUnitId } : {}),
});

export const reportsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getReport: builder.query<ReportTable, ReportFilterArgs & { page: number }>({
      query: (args) => ({ url: `${base}/${args.report}`, params: { ...params(args), page: args.page }, timeout: LONG_TIMEOUT_MS }),
      extraOptions: once,
    }),
    // Every asset of the period with its months; not paged.
    getTcoReport: builder.query<TcoReportDto, TcoReportArgs>({
      query: (params) => ({ url: `${base}/cost-of-ownership/monthly`, params, timeout: LONG_TIMEOUT_MS }),
      extraOptions: once,
    }),
    // Every matching row (at most 2,000), for print.
    getReportRows: builder.query<ReportTable, ReportFilterArgs>({
      query: (args) => ({ url: `${base}/${args.report}/all`, params: params(args), timeout: LONG_TIMEOUT_MS }),
      extraOptions: once,
      keepUnusedDataFor: 0,
    }),
    // The whole filter (at most 10,000 rows) as CSV text; an error body stays the server's ProblemDetails.
    exportReport: builder.query<ReportCsvFile, ReportFilterArgs>({
      query: (args) => ({
        url: `${base}/${args.report}/export`,
        params: params(args),
        timeout: LONG_TIMEOUT_MS,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          if (response.ok) return { text, fileName: `${args.report}.csv` };
          try {
            return JSON.parse(text);
          } catch {
            return text;
          }
        },
      }),
      transformResponse: (value: unknown) => value as ReportCsvFile,
      extraOptions: once,
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetTcoReportQuery, useGetReportQuery, useLazyGetReportRowsQuery, useLazyExportReportQuery } = reportsApi;

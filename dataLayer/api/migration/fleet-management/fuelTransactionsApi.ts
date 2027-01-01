import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FuelImportGoodDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelImportGoodDto';
import type { FuelImportNoteDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelImportNoteDto';
import type { FuelImportResultDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelImportResultDto';
import type { FuelImportRowDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelImportRowDto';
import type { FuelSpendSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelSpendSummaryDto';
import type { FuelTransactionChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionChangeDto';
import type { FuelTransactionDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionDto';
import type { FuelTransactionExportDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionExportDto';
import type { FuelTransactionPageDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionPageDto';
import type { FuelTransactionPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionPatchDto';
import type { FuelTransactionRowDto } from '@/client-side.Commons/dataLayer/open-api/models/FuelTransactionRowDto';

// api-server's FuelTransactionsController (/api/fleet/fuel-transactions): the fuel card transactions of the caller's company (Fleet > Fuel Cards).
// Any member may call. Nothing is deleted; only the disposition, and an asset the import did not find, can change.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed, AssetNotFound, AssetFixed (errors.AssetId); 404 FuelTransactionNotFound; 409 FuelTransactionChanged.
// Date, from and to are the company's calendar dates, Time its clock time; ChangedDate and CreationDate are unix seconds. Volumes are litres, money is in dollars.
const base = APP_CONFIG.BASE_API_URL + 'fleet/fuel-transactions';

export type {
  FuelImportGoodDto, FuelImportNoteDto, FuelImportResultDto, FuelImportRowDto, FuelTransactionChangeDto, FuelTransactionDto, FuelTransactionPageDto, FuelTransactionRowDto,
};

export type { FuelSpendSummaryDto };
export type FuelTransactionSort = 'disposition' | 'date' | 'time' | 'driver' | 'asset' | 'fuel' | 'def' | 'nonfuel' | 'start' | 'end' | 'over';
export type FuelTransactionFilter = { from?: string; to?: string; dispositionId?: number; search?: string; sort: FuelTransactionSort; descending: boolean };
/** A file of 5000 rows, or an export of many thousands of transactions. */
const LONG_TIMEOUT_MS = 60 * 1000;
export type FuelImportArgs = { volumeUnit: 'gal' | 'l'; rows: FuelImportRowDto[] };

export const fuelTransactionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page, the number of matching transactions and the totals over all of them.
    getFuelTransactions: builder.query<FuelTransactionPageDto, FuelTransactionFilter & { page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['FuelTransactions'],
    }),
    // 200: the card spending of the days (at most 366). branch: absent = all, "none" = assets without one, or a unit id.
    getFuelSpendSummary: builder.query<FuelSpendSummaryDto, { from: string; to: string; branch?: number | 'none' }>({
      query: (params) => ({ url: `${base}/summary`, params }),
      providesTags: ['FuelTransactions'],
    }),
    // 200: every matching transaction. Asked for by the Export button only: no tag, so a later change does not load it again, and nothing is kept.
    exportFuelTransactions: builder.query<FuelTransactionExportDto, FuelTransactionFilter>({
      query: (params) => ({ url: `${base}/export`, params, timeout: LONG_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
    }),
    // 200: the transaction with its tank, distance, history and Version.
    getFuelTransaction: builder.query<FuelTransactionDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['FuelTransactions'],
    }),
    // 200: only the fields sent change; Version is required.
    patchFuelTransaction: builder.mutation<FuelTransactionDto, { id: number; patch: FuelTransactionPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      // Also after an error, so a refused change shows what is there now.
      invalidatesTags: ['FuelTransactions'],
    }),
    // 200: what an import of these rows would do; nothing is written. The card cell must already be cut to its last four digits.
    checkFuelImport: builder.mutation<FuelImportResultDto, FuelImportArgs>({
      query: ({ volumeUnit, rows }) => ({ url: `${base}/import/check`, method: 'POST', body: { VolumeUnit: volumeUnit, Rows: rows }, timeout: LONG_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
    }),
    // 200: the good rows are added. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; it is kept until the server has answered for it.
    importFuelTransactions: builder.mutation<FuelImportResultDto, FuelImportArgs & { key: string }>({
      query: ({ volumeUnit, rows, key }) => ({
        url: `${base}/import`, method: 'POST', body: { VolumeUnit: volumeUnit, Rows: rows }, headers: { 'Idempotency-Key': key }, timeout: LONG_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the rows may have arrived although the answer did not.
      invalidatesTags: ['FuelTransactions'],
    }),
  }),
});

export const {
  useGetFuelTransactionsQuery, useGetFuelSpendSummaryQuery, useLazyExportFuelTransactionsQuery, useGetFuelTransactionQuery, usePatchFuelTransactionMutation, useCheckFuelImportMutation,
  useImportFuelTransactionsMutation,
} = fuelTransactionsApi;

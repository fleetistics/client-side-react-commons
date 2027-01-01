import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ExpenseChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseChangeDto';
import type { ExpenseCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseCreateDto';
import type { ExpenseDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseDto';
import type { ExpenseExportDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseExportDto';
import type { ExpenseFileDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseFileDto';
import type { ExpensePageDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpensePageDto';
import type { ExpensePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpensePatchDto';
import type { ExpenseRowDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseRowDto';
import type { ExpenseSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/ExpenseSummaryDto';

// api-server's ExpensesController (/api/fleet/expenses): the expenses of the caller's company (Fleet > Expenses). Any member may call. Nothing is deleted.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), AssetNotFound (errors.AssetIds), FileRejected (errors.File); 404 ExpenseNotFound, FileNotFound, FileMissing;
//   409 ExpenseChanged, ExpenseNotAwaiting, TooManyFiles; 503 FileStorageUnavailable. 401 is handled by the shared API layer.
// ExpenseDate, from and to are the company's calendar dates; CreationDate, DecidedDate and ChangedDate are unix seconds. Money is in dollars.
const base = APP_CONFIG.BASE_API_URL + 'fleet/expenses';

export type { ExpenseChangeDto, ExpenseCreateDto, ExpenseDto, ExpenseFileDto, ExpensePageDto, ExpensePatchDto, ExpenseRowDto, ExpenseSummaryDto };

export type ExpenseSort = 'date' | 'expense' | 'category' | 'asset' | 'by' | 'total' | 'status';
/** Every filter except the status tab: what the figures follow. */
export type ExpenseFilter = { search?: string; categoryId?: number; assetId?: number; from?: string; to?: string };
export type ExpenseListFilter = ExpenseFilter & { statusId?: number; show?: 'spent' | 'reimbursable'; sort: ExpenseSort; descending: boolean };

/** A receipt of up to 10 MB may not fit the shared 10 s limit, and is not sent or read three times on a failure. */
const FILE_TIMEOUT_MS = 10 * 60 * 1000;
/** An export of many thousands of expenses. */
const EXPORT_TIMEOUT_MS = 60 * 1000;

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

export const expensesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page and the number of matching expenses.
    getExpenses: builder.query<ExpensePageDto, ExpenseListFilter & { page: number; pageSize: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['Expenses'],
    }),
    // 200: this month and awaiting approval of the company; the other sums follow the filters.
    getExpenseSummary: builder.query<ExpenseSummaryDto, ExpenseFilter>({
      query: (params) => ({ url: `${base}/summary`, params }),
      providesTags: ['Expenses'],
    }),
    // 200: every matching expense. Asked for by the Export button only: no tag, so a later change does not load it again, and nothing is kept.
    exportExpenses: builder.query<ExpenseExportDto, ExpenseListFilter>({
      query: (params) => ({ url: `${base}/export`, params, timeout: EXPORT_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
    }),
    // 200: the expense with its assets, files, history and Version.
    getExpense: builder.query<ExpenseDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['Expenses'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createExpense: builder.mutation<ExpenseDto, ExpenseCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['Expenses'],
    }),
    // 200: only the fields sent change; Version is required. A rejected expense is submitted again by any save.
    patchExpense: builder.mutation<ExpenseDto, { id: number; patch: ExpensePatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      // Also after an error, so a refused change shows what is there now.
      invalidatesTags: ['Expenses'],
    }),
    // 200: approved, or rejected with a reason. Version is the one the user saw.
    decideExpense: builder.mutation<ExpenseDto, { id: number; version: string; approve: boolean; reason?: string }>({
      query: ({ id, version, approve, reason }) => ({ url: `${base}/${id}/${approve ? 'approve' : 'reject'}`, method: 'POST', body: { Version: version, Reason: reason } }),
      invalidatesTags: ['Expenses'],
    }),
    // 201: the request body is the file itself. [Idempotent]. The expense's Version does not change.
    addExpenseFile: builder.mutation<ExpenseFileDto, { expenseId: number; file: File; key: string }>({
      query: ({ expenseId, file, key }) => ({
        url: `${base}/${expenseId}/files`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the file may have arrived although the answer did not.
      invalidatesTags: ['Expenses'],
    }),
    // 200: the file as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
    getExpenseFile: builder.query<string, { expenseId: number; fileId: number }>({
      query: ({ expenseId, fileId }) => ({ url: `${base}/${expenseId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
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
  useGetExpensesQuery, useGetExpenseSummaryQuery, useLazyExportExpensesQuery, useGetExpenseQuery, useCreateExpenseMutation, usePatchExpenseMutation,
  useDecideExpenseMutation, useAddExpenseFileMutation, useGetExpenseFileQuery, useLazyGetExpenseFileQuery,
} = expensesApi;

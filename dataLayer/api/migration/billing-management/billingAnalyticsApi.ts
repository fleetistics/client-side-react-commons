import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { BillingDashboardDto } from '@/client-side.Commons/dataLayer/open-api/models/BillingDashboardDto';
import type { BillingQualityDto } from '@/client-side.Commons/dataLayer/open-api/models/BillingQualityDto';
import type { MrrPointDto } from '@/client-side.Commons/dataLayer/open-api/models/MrrPointDto';
import type { RevenueSliceDto } from '@/client-side.Commons/dataLayer/open-api/models/RevenueSliceDto';
import type { TopAccountDto } from '@/client-side.Commons/dataLayer/open-api/models/TopAccountDto';
import type { RecurringChargePageDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringChargePageDto';
import type { RecurringChargeRowDto } from '@/client-side.Commons/dataLayer/open-api/models/RecurringChargeRowDto';
import type { PaymentIssuesDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentIssuesDto';
import type { PaymentIssueRowDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentIssueRowDto';
import type { PaymentIssuesSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentIssuesSummaryDto';
import type { PaymentIssueMarkDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentIssueMarkDto';

// api-server's BillingAnalyticsController (/api/billing/analytics): the seller's Billing Dashboard, its recurring charges table with the CSV, and Payment Issues with resolve and reopen. Any member of the seller company
// may call; every route is scoped to the caller's company as the seller. A company that sells nothing gets zeros and empty lists, not an error.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (dashboard: Range; charges and export: Search, Status, Sort, Page, PageSize; payment issues: Search, Stage).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'billing/analytics';

// The tag ids are the ones the seller mutations already invalidate (a payment, an issued invoice, a completed order, a stopped charge), so these pages refresh with no new invalidation.
const INVOICES_TAG = { type: 'Invoices', id: 'LIST' } as const;
const CHARGES_TAG = { type: 'Invoices', id: 'CHARGES' } as const;
const ORDERS_TAG = { type: 'Orders', id: 'LIST' } as const;
const ACCOUNTS_TAG = { type: 'CompanyAccounts', id: 'LIST' } as const;

export type {
  BillingDashboardDto, BillingQualityDto, MrrPointDto, RevenueSliceDto, TopAccountDto, RecurringChargePageDto, RecurringChargeRowDto, PaymentIssuesDto, PaymentIssueRowDto, PaymentIssuesSummaryDto, PaymentIssueMarkDto,
};

export type DashboardRange = 3 | 6 | 12;
export type ChargeStatusFilter = 'all' | 'active' | 'stopped';
export type ChargeSort = 'account' | 'service' | 'amount' | 'since';
export type PaymentStageFilter = 'all' | 'past-due' | 'serious' | 'critical' | 'suspended' | 'watch' | 'resolved';
export type GetRecurringChargesArg = { search?: string; status?: ChargeStatusFilter; sort: ChargeSort; descending: boolean; page: number; pageSize: number };
/** The CSV as text (the byte-order mark is added again by the page) and the file name the server chose. */
export type CsvFile = { text: string; fileName: string };

const chargeParams = ({ search, status, sort, descending }: Pick<GetRecurringChargesArg, 'search' | 'status' | 'sort' | 'descending'>) => {
  const params: Record<string, string | number | boolean> = { sort, descending };
  const text = search?.trim();
  if (text) params.search = text;
  if (status && status !== 'all') params.status = status;
  return params;
};

export const billingAnalyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the dashboard figures for the last 3, 6 or 12 months; 400 Range.
    getBillingDashboard: builder.query<BillingDashboardDto, DashboardRange>({
      query: (range) => ({ url: `${base}/dashboard`, params: { range } }),
      providesTags: [INVOICES_TAG, CHARGES_TAG, ORDERS_TAG, ACCOUNTS_TAG],
    }),
    // 200: one page of the seller's recurring charges.
    getRecurringCharges: builder.query<RecurringChargePageDto, GetRecurringChargesArg>({
      query: ({ page, pageSize, ...rest }) => ({ url: `${base}/recurring-charges`, params: { ...chargeParams(rest), page, pageSize } }),
      providesTags: [CHARGES_TAG],
    }),
    // 200: every matching charge as a CSV file (text/csv). Read as text; no tag, the file is not cached for reuse. Run it through `.unwrap()` and show failures with ShowApiError.
    exportRecurringCharges: builder.query<CsvFile, Omit<GetRecurringChargesArg, 'page' | 'pageSize'>>({
      query: (arg) => ({
        url: `${base}/recurring-charges/export`,
        params: chargeParams(arg),
        responseHandler: async (response: Response) => {
          const text = await response.text();
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'recurring-charges.csv' };
        },
      }),
      // A response handler may hand back an object, which RTK Query then stores as the result. The type is set here.
      transformResponse: (value: unknown) => value as CsvFile,
    }),
    // 200: the accounts with past due invoices. `stage` and `search` only narrow the items; the summary covers every issue.
    getPaymentIssues: builder.query<PaymentIssuesDto, { stage?: PaymentStageFilter; search?: string }>({
      query: ({ stage, search }) => {
        const params: Record<string, string> = {};
        if (stage && stage !== 'all') params.stage = stage;
        const text = search?.trim();
        if (text) params.search = text;
        return { url: `${base}/payment-issues`, params };
      },
      providesTags: [INVOICES_TAG, ACCOUNTS_TAG],
    }),
    // 204. 409 IssueChanged when the row is no longer what was on the screen. No invoice, balance or account status changes.
    markPaymentIssue: builder.mutation<void, { resolve: boolean; body: PaymentIssueMarkDto }>({
      query: ({ resolve, body }) => ({ url: `${base}/payment-issues/${resolve ? 'resolve' : 'reopen'}`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [INVOICES_TAG],
    }),
  }),
});

export const { useGetBillingDashboardQuery, useGetRecurringChargesQuery, useLazyExportRecurringChargesQuery, useGetPaymentIssuesQuery, useMarkPaymentIssueMutation } = billingAnalyticsApi;

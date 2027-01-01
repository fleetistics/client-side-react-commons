import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { JobPaymentPageDto } from '@/client-side.Commons/dataLayer/open-api/models/JobPaymentPageDto';
import type { JobPaymentRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobPaymentRowDto';
import type { JobPaymentSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobPaymentSummaryDto';

export type { JobPaymentPageDto, JobPaymentRowDto, JobPaymentSummaryDto };
export type JobPaymentFilter = { methodId?: number; thisMonth?: boolean; counted?: boolean; search?: string };
export type JobPaymentsCsvFile = { text: string; fileName: string };

// api-server's JobPaymentsController (/api/jobs/payments): the payments received for job invoices, read only. Payments are recorded and voided
// through invoicesApi, whose actions invalidate the tag these queries provide.
const base = APP_CONFIG.BASE_API_URL + 'jobs/payments';
const PAYMENTS_TAG = { type: 'Invoices', id: 'LIST' } as const;
const LONG_TIMEOUT_MS = 10 * 60 * 1000;

export const jobPaymentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobPayments: builder.query<JobPaymentPageDto, JobPaymentFilter & { page: number }>({ query: (params) => ({ url: base, params }), providesTags: [PAYMENTS_TAG] }),
    getJobPaymentSummary: builder.query<JobPaymentSummaryDto, void>({ query: () => ({ url: `${base}/summary` }), providesTags: [PAYMENTS_TAG] }),
    // The CSV of every payment the filters match, read as text with the server's file name. No tag: run it through `.unwrap()`.
    exportJobPayments: builder.query<JobPaymentsCsvFile, JobPaymentFilter>({
      query: (params) => ({
        url: `${base}/export`,
        params,
        timeout: LONG_TIMEOUT_MS,
        responseHandler: async (response: Response) => {
          const text = await response.text();
          if (!response.ok) {
            try {
              return JSON.parse(text);
            } catch {
              return text;
            }
          }
          const match = /filename="?([^";]+)"?/i.exec(response.headers.get('Content-Disposition') ?? '');
          return { text, fileName: match?.[1] ?? 'job-payments.csv' };
        },
      }),
      transformResponse: (value: unknown) => value as JobPaymentsCsvFile,
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetJobPaymentsQuery, useGetJobPaymentSummaryQuery, useLazyExportJobPaymentsQuery } = jobPaymentsApi;

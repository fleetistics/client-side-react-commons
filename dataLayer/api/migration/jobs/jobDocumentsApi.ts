import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { JobDocumentPageDto } from '@/client-side.Commons/dataLayer/open-api/models/JobDocumentPageDto';
import type { JobDocumentRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobDocumentRowDto';
import type { JobDocumentSellerDto } from '@/client-side.Commons/dataLayer/open-api/models/JobDocumentSellerDto';
import type { JobDocumentSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobDocumentSummaryDto';

export type { JobDocumentPageDto, JobDocumentRowDto, JobDocumentSellerDto, JobDocumentSummaryDto };
export type JobDocumentFilter = { stage?: string; search?: string };

// api-server's JobDocumentsController (/api/jobs/documents): the quotes, work orders and invoices of jobs, read only. They are changed through the
// quote, job and invoice actions, which invalidate one of the tags below.
const base = APP_CONFIG.BASE_API_URL + 'jobs/documents';
const TAGS = ['Jobs', 'JobQuotes', { type: 'Invoices', id: 'LIST' }] as const;

export const jobDocumentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobDocuments: builder.query<JobDocumentPageDto, JobDocumentFilter & { page: number }>({ query: (params) => ({ url: base, params }), providesTags: TAGS }),
    getJobDocumentSummary: builder.query<JobDocumentSummaryDto, void>({ query: () => ({ url: `${base}/summary` }), providesTags: TAGS }),
    getJobDocumentSeller: builder.query<JobDocumentSellerDto, void>({ query: () => ({ url: `${base}/seller` }) }),
  }),
});

export const { useGetJobDocumentsQuery, useGetJobDocumentSummaryQuery, useGetJobDocumentSellerQuery } = jobDocumentsApi;

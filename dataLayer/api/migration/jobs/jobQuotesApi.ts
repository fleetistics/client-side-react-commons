import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CreatedJobQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/CreatedJobQuoteDto';
import type { JobQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteDto';
import type { JobQuoteExpiryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteExpiryDto';
import type { JobQuoteJobDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteJobDto';
import type { JobQuoteLineDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteLineDto';
import type { JobQuoteLineInDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteLineInDto';
import type { JobQuoteLinkDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteLinkDto';
import type { JobQuotePageDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuotePageDto';
import type { JobQuoteProductDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteProductDto';
import type { JobQuoteRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteRowDto';
import type { JobQuoteSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteSettingsDto';
import type { JobQuoteSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobQuoteSummaryDto';
import type { SaveJobQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveJobQuoteDto';
import type { UpdateJobQuoteDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateJobQuoteDto';

export type { CreatedJobQuoteDto, JobQuoteDto, JobQuoteExpiryDto, JobQuoteJobDto, JobQuoteLineDto, JobQuoteLineInDto, JobQuoteLinkDto, JobQuotePageDto, JobQuoteProductDto, JobQuoteRowDto, JobQuoteSettingsDto, JobQuoteSummaryDto, SaveJobQuoteDto, UpdateJobQuoteDto };

// api-server's JobQuotesController (/api/jobs/quotes, /api/jobs/requests/{id}/quote): quotes written for a contact, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 404 QuoteNotFound; 409 QuoteStatus, QuoteChanged, QuoteExpired,
// JobStep, and for Convert to Quote the request's codes. Status 1 draft, 2 sent, 3 accepted, 4 declined. Days are "yyyy-MM-dd", moments unix seconds.
// Every step sends the quote's Version.
const base = APP_CONFIG.BASE_API_URL + 'jobs';
const once = { retryCondition: () => false };
/** A quote step can change its job and its request, and a refusal must show what is there now. */
const touched = ['JobQuotes', 'Jobs', 'JobRequests'] as const;

export type JobQuoteFilter = { status?: string; search?: string };
export type JobQuoteStep =
  | { id: number; step: 'send' | 'accept'; body: { Version: number } }
  | { id: number; step: 'expiry'; body: { Version: number; ExpiryDate?: string } }
  | { id: number; step: 'decline'; body: { Version: number; CancelJob: boolean } };

export const jobQuotesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobQuotes: builder.query<JobQuotePageDto, JobQuoteFilter & { page: number }>({ query: (params) => ({ url: `${base}/quotes`, params }), providesTags: ['JobQuotes'] }),
    getJobQuoteSummary: builder.query<JobQuoteSummaryDto, void>({ query: () => ({ url: `${base}/quotes/summary` }), providesTags: ['JobQuotes'] }),
    getJobQuote: builder.query<JobQuoteDto, number>({ query: (id) => ({ url: `${base}/quotes/${id}` }), providesTags: ['JobQuotes'] }),
    getJobQuoteSettings: builder.query<JobQuoteSettingsDto, { contactUserId?: number }>({ query: (params) => ({ url: `${base}/quotes/settings`, params }) }),
    getJobQuoteJobs: builder.query<JobQuoteJobDto[], number>({ query: (contactUserId) => ({ url: `${base}/quotes/jobs`, params: { contactUserId } }), providesTags: ['Jobs'] }),
    getJobQuoteProducts: builder.query<JobQuoteProductDto[], { search?: string }>({ query: (params) => ({ url: `${base}/quotes/products`, params }) }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createJobQuote: builder.mutation<CreatedJobQuoteDto, { body: SaveJobQuoteDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/quotes`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
    createSimilarJobQuote: builder.mutation<CreatedJobQuoteDto, { id: number; key: string }>({
      query: ({ id, key }) => ({ url: `${base}/quotes/${id}/similar`, method: 'POST', headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
    convertJobRequestToQuote: builder.mutation<CreatedJobQuoteDto, { id: number; version: number; key: string }>({
      query: ({ id, version, key }) => ({ url: `${base}/requests/${id}/quote`, method: 'POST', body: { Version: version }, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
    updateJobQuote: builder.mutation<JobQuoteDto, { id: number; body: UpdateJobQuoteDto }>({
      query: ({ id, body }) => ({ url: `${base}/quotes/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
    stepJobQuote: builder.mutation<JobQuoteDto, JobQuoteStep>({
      query: ({ id, step, body }) => ({ url: `${base}/quotes/${id}/${step}`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: [...touched],
    }),
  }),
});

export const {
  useGetJobQuotesQuery, useGetJobQuoteSummaryQuery, useGetJobQuoteQuery, useGetJobQuoteSettingsQuery, useGetJobQuoteJobsQuery, useGetJobQuoteProductsQuery,
  useCreateJobQuoteMutation, useCreateSimilarJobQuoteMutation, useConvertJobRequestToQuoteMutation, useUpdateJobQuoteMutation, useStepJobQuoteMutation,
} = jobQuotesApi;

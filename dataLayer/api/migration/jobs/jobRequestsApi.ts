import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ConvertJobRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/ConvertJobRequestDto';
import type { CreatedJobRecordDto } from '@/client-side.Commons/dataLayer/open-api/models/CreatedJobRecordDto';
import type { JobContactDto } from '@/client-side.Commons/dataLayer/open-api/models/JobContactDto';
import type { JobHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobHistoryDto';
import type { JobPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/JobPersonDto';
import type { JobRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/JobRequestDto';
import type { JobRequestPageDto } from '@/client-side.Commons/dataLayer/open-api/models/JobRequestPageDto';
import type { JobRequestRowDto } from '@/client-side.Commons/dataLayer/open-api/models/JobRequestRowDto';
import type { JobRequestSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobRequestSummaryDto';
import type { JobSiteDto } from '@/client-side.Commons/dataLayer/open-api/models/JobSiteDto';
import type { SaveJobRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveJobRequestDto';
import type { UpdateJobRequestDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateJobRequestDto';

export type { ConvertJobRequestDto, CreatedJobRecordDto, JobContactDto, JobHistoryDto, JobPersonDto, JobRequestDto, JobRequestPageDto, JobRequestRowDto, JobRequestSummaryDto, JobSiteDto, SaveJobRequestDto, UpdateJobRequestDto };

// api-server's JobRequestsController (/api/jobs/requests, /api/jobs/contacts, /api/jobs/people): work someone asked for, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 404 RequestNotFound; 409 RequestChanged, RequestConverted (the
// convert answer carries JobId), RequestArchived, RequestStatus. Days are "yyyy-MM-dd", times of day "HH:mm:ss", moments unix seconds.
// Status 1 new, 2 assessment scheduled, 3 overdue, 4 assessed, 5 converted, 6 archived. Every step sends the request's Version.
const base = APP_CONFIG.BASE_API_URL + 'jobs';
const once = { retryCondition: () => false };

export type JobRequestFilter = { status?: string; search?: string };
/** Delete answers `true`, not the request. */
export type JobRequestStep =
  | { id: number; step: 'assessment'; body: { Version: number; Date?: string; Time?: string; UserId?: number } }
  | { id: number; step: 'assessment-done'; body: { Version: number; Findings?: string } }
  | { id: number; step: 'archive' | 'unarchive' | 'delete'; body: { Version: number } };

export const jobRequestsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobRequests: builder.query<JobRequestPageDto, JobRequestFilter & { page: number }>({ query: (params) => ({ url: `${base}/requests`, params }), providesTags: ['JobRequests'] }),
    getJobRequestSummary: builder.query<JobRequestSummaryDto, void>({ query: () => ({ url: `${base}/requests/summary` }), providesTags: ['JobRequests'] }),
    getJobRequest: builder.query<JobRequestDto, number>({ query: (id) => ({ url: `${base}/requests/${id}` }), providesTags: ['JobRequests'] }),
    getJobContacts: builder.query<JobContactDto[], { search?: string; kind?: number }>({ query: (params) => ({ url: `${base}/contacts`, params }) }),
    getJobContactSites: builder.query<JobSiteDto[], number>({ query: (userId) => ({ url: `${base}/contacts/${userId}/sites` }) }),
    getJobPeople: builder.query<JobPersonDto[], void>({ query: () => ({ url: `${base}/people` }) }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key.
    createJobRequest: builder.mutation<CreatedJobRecordDto, { body: SaveJobRequestDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/requests`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      // Also after an error, so that a refusal shows what is there now.
      invalidatesTags: ['JobRequests'],
    }),
    updateJobRequest: builder.mutation<JobRequestDto, { id: number; body: UpdateJobRequestDto }>({
      query: ({ id, body }) => ({ url: `${base}/requests/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['JobRequests'],
    }),
    stepJobRequest: builder.mutation<JobRequestDto | boolean, JobRequestStep>({
      query: ({ id, step, body }) => ({ url: `${base}/requests/${id}/${step}`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['JobRequests'],
    }),
    convertJobRequest: builder.mutation<CreatedJobRecordDto, { id: number; body: ConvertJobRequestDto }>({
      query: ({ id, body }) => ({ url: `${base}/requests/${id}/convert`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['JobRequests', 'Jobs'],
    }),
  }),
});

export const {
  useGetJobRequestsQuery, useGetJobRequestSummaryQuery, useGetJobRequestQuery, useGetJobContactsQuery, useGetJobContactSitesQuery, useGetJobPeopleQuery,
  useCreateJobRequestMutation, useUpdateJobRequestMutation, useStepJobRequestMutation, useConvertJobRequestMutation,
} = jobRequestsApi;

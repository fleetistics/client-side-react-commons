import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AssetJobListDto } from '@/client-side.Commons/dataLayer/open-api/models/AssetJobListDto';
import type { JobDto } from '@/client-side.Commons/dataLayer/open-api/models/JobDto';
import type { JobLineDto } from '@/client-side.Commons/dataLayer/open-api/models/JobLineDto';
import type { MoveJobDto } from '@/client-side.Commons/dataLayer/open-api/models/MoveJobDto';
import type { SetJobAssetDto } from '@/client-side.Commons/dataLayer/open-api/models/SetJobAssetDto';
import type { UpdateJobDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateJobDto';

export type { AssetJobListDto, JobDto, JobLineDto, MoveJobDto, SetJobAssetDto, UpdateJobDto };

// api-server's JobsController (/api/jobs/{id}): one job, for any signed-in user. Errors: 400 ValidationFailed (errors.<field>); 404 JobNotFound;
// 409 JobChanged, JobStep. Kind 1 customer, 2 company task. Steps 1 request, 2 quote, 3 approved, 4 scheduled, 5 dispatched, 6 en route, 7 on site,
// 8 completed, 9 invoiced, 10 paid, 11 closed, 12 on hold, 13 return visit, 14 cancelled. PlannedDate "yyyy-MM-dd" and PlannedTime "HH:mm:ss" are in the
// company's time zone. Every change sends the job's Version.
const base = APP_CONFIG.BASE_API_URL + 'jobs';
const once = { retryCondition: () => false };

export const jobsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJob: builder.query<JobDto, number>({ query: (id) => ({ url: `${base}/${id}` }), providesTags: ['Jobs'] }),
    // 200: the open jobs of one asset: the first ten and how many there are.
    getOpenJobsOfAsset: builder.query<AssetJobListDto, number>({ query: (assetId) => ({ url: `${base}/by-asset/${assetId}` }), providesTags: ['Jobs'] }),
    // 200: the job with the asset. 400 errors.AssetId for a sold asset or one in the shop or out of service.
    setJobAsset: builder.mutation<JobDto, { id: number; body: SetJobAssetDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/asset`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['Jobs', 'JobQuotes'],
    }),
    updateJob: builder.mutation<JobDto, { id: number; body: UpdateJobDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      extraOptions: once,
      // Also after an error, so that a refusal shows what is there now.
      invalidatesTags: ['Jobs', 'JobQuotes'],
    }),
    moveJob: builder.mutation<JobDto, { id: number; body: MoveJobDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/step`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['Jobs', 'JobQuotes'],
    }),
  }),
});

export const { useGetOpenJobsOfAssetQuery, useSetJobAssetMutation, useGetJobQuery, useUpdateJobMutation, useMoveJobMutation } = jobsApi;

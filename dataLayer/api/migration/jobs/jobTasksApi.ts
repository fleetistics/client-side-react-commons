import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { JobTaskDto } from '@/client-side.Commons/dataLayer/open-api/models/JobTaskDto';
import type { JobTaskPageDto } from '@/client-side.Commons/dataLayer/open-api/models/JobTaskPageDto';
import type { JobTaskSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/JobTaskSummaryDto';
import type { OpenJobDto } from '@/client-side.Commons/dataLayer/open-api/models/OpenJobDto';
import type { OpenJobListDto } from '@/client-side.Commons/dataLayer/open-api/models/OpenJobListDto';
import type { SaveJobTaskDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveJobTaskDto';
import type { UpdateJobTaskDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdateJobTaskDto';

export type { JobTaskDto, JobTaskPageDto, JobTaskSummaryDto, OpenJobDto, OpenJobListDto, SaveJobTaskDto, UpdateJobTaskDto };
export type JobTaskFilter = { filter?: string; search?: string };

// api-server's JobTasksController (/api/jobs/tasks, /api/jobs/{id}/tasks, /api/jobs/open): the tasks of jobs, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<field>); 404 TaskNotFound, JobNotFound; 409 TaskChanged. Days are
// "yyyy-MM-dd". Every step sends the task's Version.
const base = APP_CONFIG.BASE_API_URL + 'jobs';
const once = { retryCondition: () => false };
// A row also shows its job, which job actions change.
const TAGS = ['JobTasks', 'Jobs'] as const;

export const jobTasksApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getJobTasks: builder.query<JobTaskPageDto, JobTaskFilter & { page: number }>({ query: (params) => ({ url: `${base}/tasks`, params }), providesTags: TAGS }),
    getJobTaskSummary: builder.query<JobTaskSummaryDto, void>({ query: () => ({ url: `${base}/tasks/summary` }), providesTags: TAGS }),
    getTasksOfJob: builder.query<JobTaskDto[], number>({ query: (jobId) => ({ url: `${base}/${jobId}/tasks` }), providesTags: TAGS }),
    getOpenJobs: builder.query<OpenJobListDto, { search?: string }>({ query: (params) => ({ url: `${base}/open`, params }), providesTags: ['Jobs'] }),
    // [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a repeat after a lost answer sends the same key and body.
    createJobTask: builder.mutation<JobTaskDto, { body: SaveJobTaskDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/tasks`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: once,
      // Also after an error, so that a refusal shows what is there now.
      invalidatesTags: ['JobTasks'],
    }),
    updateJobTask: builder.mutation<JobTaskDto, { id: number; body: UpdateJobTaskDto }>({
      query: ({ id, body }) => ({ url: `${base}/tasks/${id}`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: ['JobTasks'],
    }),
    setJobTaskStatus: builder.mutation<JobTaskDto, { id: number; statusId: number; version: number }>({
      query: ({ id, statusId, version }) => ({ url: `${base}/tasks/${id}/status`, method: 'POST', body: { StatusId: statusId, Version: version } }),
      extraOptions: once,
      invalidatesTags: ['JobTasks'],
    }),
    deleteJobTask: builder.mutation<JobTaskDto, { id: number; version: number }>({
      query: ({ id, version }) => ({ url: `${base}/tasks/${id}/delete`, method: 'POST', body: { Version: version } }),
      extraOptions: once,
      invalidatesTags: ['JobTasks'],
    }),
  }),
});

export const {
  useGetJobTasksQuery, useGetJobTaskSummaryQuery, useGetTasksOfJobQuery, useGetOpenJobsQuery, useCreateJobTaskMutation, useUpdateJobTaskMutation,
  useSetJobTaskStatusMutation, useDeleteJobTaskMutation,
} = jobTasksApi;

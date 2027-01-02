import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { ChecklistTemplateDto } from '@/client-side.Commons/dataLayer/open-api/models/ChecklistTemplateDto';
import type { ChecklistTemplateSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/ChecklistTemplateSaveDto';
import type { JobChecklistsDto } from '@/client-side.Commons/dataLayer/open-api/models/JobChecklistsDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { ChecklistTemplateDto, ChecklistTemplateSaveDto, JobChecklistsDto };

// api-server's ChecklistTemplatesController and JobChecklistsController. Errors: 400 ValidationFailed; 404 ChecklistNotFound, JobNotFound;
// 409 JobStep (closed or cancelled job), ChecklistTicked.
const templates = APP_CONFIG.BASE_API_URL + 'jobs/checklist-templates';
const ofJob = (jobId: number) => `${APP_CONFIG.BASE_API_URL}jobs/${jobId}/checklists`;
// A write that creates is not sent again by itself.
const once = { retryCondition: () => false };

export const checklistsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getChecklistTemplates: builder.query<ChecklistTemplateDto[], void>({ query: () => ({ url: templates }), providesTags: ['ChecklistTemplates'] }),
    saveChecklistTemplate: builder.mutation<ChecklistTemplateDto[], { id?: number; body: ChecklistTemplateSaveDto }>({
      query: ({ id, body }) => ({ url: id ? `${templates}/${id}` : templates, method: id ? 'PUT' : 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['ChecklistTemplates', 'JobChecklists'],
    }),
    archiveChecklistTemplate: builder.mutation<ChecklistTemplateDto[], number>({
      query: (id) => ({ url: `${templates}/${id}/archive`, method: 'POST' }),
      invalidatesTags: ['ChecklistTemplates', 'JobChecklists'],
    }),
    getJobChecklists: builder.query<JobChecklistsDto, number>({ query: (jobId) => ({ url: ofJob(jobId) }), providesTags: ['JobChecklists'] }),
    addJobChecklist: builder.mutation<JobChecklistsDto, { jobId: number; templateId: number }>({
      query: ({ jobId, templateId }) => ({ url: ofJob(jobId), method: 'POST', body: { TemplateId: templateId } }),
      extraOptions: once,
      invalidatesTags: ['JobChecklists'],
    }),
    tickJobChecklistItem: builder.mutation<JobChecklistsDto, { jobId: number; itemId: number; ticked: boolean }>({
      query: ({ jobId, itemId, ticked }) => ({ url: `${ofJob(jobId)}/items/${itemId}`, method: 'PUT', body: { Ticked: ticked } }),
      invalidatesTags: ['JobChecklists'],
    }),
    removeJobChecklist: builder.mutation<JobChecklistsDto, { jobId: number; checklistId: number }>({
      query: ({ jobId, checklistId }) => ({ url: `${ofJob(jobId)}/${checklistId}`, method: 'DELETE' }),
      invalidatesTags: ['JobChecklists'],
    }),
  }),
});

export const {
  useGetChecklistTemplatesQuery, useSaveChecklistTemplateMutation, useArchiveChecklistTemplateMutation,
  useGetJobChecklistsQuery, useAddJobChecklistMutation, useTickJobChecklistItemMutation, useRemoveJobChecklistMutation,
} = checklistsApi;

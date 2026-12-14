import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { PipelineEntryCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineEntryCreateDto';
import type { PipelineEntryDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineEntryDto';
import type { PipelineEntryPutDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineEntryPutDto';
import type { PipelineListDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineListDto';
import type { PipelineNewCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineNewCompanyDto';
import type { PipelineStageMovedDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineStageMovedDto';
import type { PipelineStageTotalDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineStageTotalDto';
import type { PipelineSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineSummaryDto';

// api-server's PipelineController (/api/sales/pipeline): the sales pipeline of the caller's company. Any member of the company may call. Version is the exact row version (a string; send it back
// unchanged on update; missing = 400 errors.Version). Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>, a new company as errors["NewCompany.<Field>"]), NoCompany (writes only; reads answer empty);
//   404 PipelineEntryNotFound, CompanyNotFound (errors.CompanyId), UserNotFound (errors["NewCompany.OwnerUserId"]);
//   409 AlreadyInPipeline (errors.CompanyId), PipelineEntryChanged (someone saved first: the list reloads).
// A delete retried after a lost 204 answers 404: the page treats it as removed. 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'sales/pipeline';

const PIPELINE = { type: 'Sales', id: 'PIPELINE' } as const;
const OPPS = { type: 'Sales', id: 'OPPS' } as const;
// An activity logged in the shared Activity dialog, or an edit in Contacts, changes what the pipeline shows (last contact, owner, city, fleet).
const READ_TAGS = [PIPELINE, { type: 'Contacts', id: 'ALL' }, { type: 'Activities', id: 'ALL' }] as const;

export type { PipelineEntryDto, PipelineEntryCreateDto, PipelineEntryPutDto, PipelineListDto, PipelineNewCompanyDto, PipelineStageMovedDto, PipelineStageTotalDto, PipelineSummaryDto };

type Keyed = { key: string };

export type PipelineListArgs = { StageId?: number; Search?: string; OwnerUserId?: number; Sort?: string; Descending?: boolean; Page?: number; PageSize?: number };
export type PipelineSummaryArgs = { Search?: string; OwnerUserId?: number };

function params(args: Record<string, string | number | boolean | undefined>): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(args)) {
    if (v === undefined || v === '' || v === false) continue;
    out[k] = typeof v === 'string' ? v.trim() : v;
  }
  return out;
}

export const pipelineApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page of entries; StageId picks a board column, none = all. Search up to 100 characters.
    getPipeline: builder.query<PipelineListDto, PipelineListArgs>({
      query: (args) => ({ url: base, params: params(args) }),
      providesTags: () => [...READ_TAGS],
    }),
    // 200: the KPIs and the four stage totals (same filters as the list, without StageId).
    getPipelineSummary: builder.query<PipelineSummaryDto, PipelineSummaryArgs>({
      query: (args) => ({ url: `${base}/summary`, params: params(args) }),
      providesTags: () => [...READ_TAGS],
    }),
    // 200: one entry with its notes; 404 PipelineEntryNotFound.
    getPipelineEntry: builder.query<PipelineEntryDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: () => [...READ_TAGS],
    }),
    // 201: the entry. [Idempotent]: `key` is a GUID made once per dialog flow and sent as the Idempotency-Key header (a retry resends the same key; renewed after a final answer).
    // A new company also appears in Contacts.
    createPipelineEntry: builder.mutation<PipelineEntryDto, PipelineEntryCreateDto & Keyed>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: (_result, _error, arg) => [PIPELINE, OPPS, ...(arg.NewCompany ? [{ type: 'Contacts', id: 'ALL' } as const] : [])],
    }),
    // 200: the entry with its new Version. Also invalidates on an error, so 404 and 409 PipelineEntryChanged reload the list.
    updatePipelineEntry: builder.mutation<PipelineEntryDto, { id: number; body: PipelineEntryPutDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      invalidatesTags: () => [PIPELINE, OPPS],
    }),
    // 200: the board move, stage only (no Version: the last move wins). Also invalidates on an error.
    movePipelineEntry: builder.mutation<PipelineStageMovedDto, { id: number; stageId: number }>({
      query: ({ id, stageId }) => ({ url: `${base}/${id}/stage`, method: 'PUT', body: { StageId: stageId } }),
      invalidatesTags: () => [PIPELINE, OPPS],
    }),
    // 204: removes the entry only (the company and its opportunities stay). Also invalidates on an error.
    deletePipelineEntry: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: () => [PIPELINE, OPPS],
    }),
  }),
});

export const {
  useGetPipelineQuery, useGetPipelineSummaryQuery, useGetPipelineEntryQuery,
  useCreatePipelineEntryMutation, useUpdatePipelineEntryMutation, useMovePipelineEntryMutation, useDeletePipelineEntryMutation,
} = pipelineApi;

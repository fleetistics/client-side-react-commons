import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { OpportunityCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityCreateDto';
import type { OpportunityDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityDto';
import type { OpportunityListDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityListDto';
import type { OpportunityProductDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityProductDto';
import type { OpportunityPutDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityPutDto';
import type { OpportunityStageChangedDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityStageChangedDto';
import type { OpportunitySummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunitySummaryDto';

// api-server's OpportunitiesController (/api/sales/opportunities): the sales opportunities of the caller's company. Any member of the company may call. Version is the exact row version (a string;
// send it back unchanged on update; missing = 400 errors.Version). Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<Field>), NoCompany (writes only), ProductNotFound (errors.ProductIds);
//   404 OpportunityNotFound, CompanyNotFound (errors.CompanyId), UserNotFound (errors.OwnerUserId);
//   409 OpportunityChanged (someone saved first: the list reloads), OpportunityNotDeletable (delete only works in Qualification).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'sales/opportunities';

const OPPS = { type: 'Sales', id: 'OPPS' } as const;

export type { OpportunityDto, OpportunityCreateDto, OpportunityPutDto, OpportunityListDto, OpportunityProductDto, OpportunityStageChangedDto, OpportunitySummaryDto };

type Keyed = { key: string };

export type OpportunityListArgs = { Tab?: string; Search?: string; Sort?: string; Descending?: boolean; Page?: number; PageSize?: number };

export const opportunitiesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page for a tab (open, won, lost, all) with the products of each row.
    getOpportunities: builder.query<OpportunityListDto, OpportunityListArgs>({
      query: ({ Search, Descending, ...rest }) => {
        const params: Record<string, string | number | boolean> = {};
        for (const [k, v] of Object.entries(rest)) if (v !== undefined && v !== '') params[k] = v;
        if (Search?.trim()) params.Search = Search.trim();
        if (Descending) params.Descending = true;
        return { url: base, params };
      },
      providesTags: () => [OPPS, { type: 'Products', id: 'LIST' }],
    }),
    // 200: KPIs and tab counts over all opportunities. WinRate is absent until one is closed.
    getOpportunitySummary: builder.query<OpportunitySummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: () => [OPPS],
    }),
    // 201: the opportunity. [Idempotent]: `key` is a GUID made once per dialog flow and sent as the Idempotency-Key header.
    createOpportunity: builder.mutation<OpportunityDto, OpportunityCreateDto & Keyed>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [OPPS],
    }),
    // 200: the opportunity with its new Version. Also invalidates on an error, so 404 and 409 OpportunityChanged reload the list.
    updateOpportunity: builder.mutation<OpportunityDto, { id: number; body: OpportunityPutDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PUT', body }),
      invalidatesTags: () => [OPPS],
    }),
    // 200: the stage select of a row (no Version: the last change wins). Also invalidates on an error.
    changeOpportunityStage: builder.mutation<OpportunityStageChangedDto, { id: number; stageId: number }>({
      query: ({ id, stageId }) => ({ url: `${base}/${id}/stage`, method: 'PUT', body: { StageId: stageId } }),
      invalidatesTags: () => [OPPS],
    }),
    // 204; 409 OpportunityNotDeletable when the stage is past Qualification. Also invalidates on an error.
    deleteOpportunity: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: () => [OPPS],
    }),
  }),
});

export const {
  useGetOpportunitiesQuery, useGetOpportunitySummaryQuery, useCreateOpportunityMutation, useUpdateOpportunityMutation,
  useChangeOpportunityStageMutation, useDeleteOpportunityMutation,
} = opportunitiesApi;

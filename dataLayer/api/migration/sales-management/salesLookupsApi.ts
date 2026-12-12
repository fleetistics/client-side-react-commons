import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { OpportunityStageDto } from '@/client-side.Commons/dataLayer/open-api/models/OpportunityStageDto';
import type { PipelineStageDto } from '@/client-side.Commons/dataLayer/open-api/models/PipelineStageDto';
import type { SalesCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesCompanyDto';
import type { SalesCompanyPickerDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesCompanyPickerDto';
import type { SalesLookupsDto } from '@/client-side.Commons/dataLayer/open-api/models/SalesLookupsDto';

// api-server's SalesLookupsController (/api/sales): the reference lists of the Sales pages and the company picker. Any member of the company may call.
// Lead sources and owners come from /api/contacts/lookups (useGetContactLookupsQuery). Errors are ProblemDetails: 400 ValidationFailed (a bad picker query: Limit 1..50, Search up to 100).
// The public company gets an empty picker list. 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'sales';

export type { SalesLookupsDto, PipelineStageDto, OpportunityStageDto, SalesCompanyDto, SalesCompanyPickerDto };

export type SalesCompanySearch = { search?: string; limit?: number; notInPipeline?: boolean };

export const salesLookupsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: pipeline stages, temperatures and opportunity stages (with probability). Stable, never invalidated.
    getSalesLookups: builder.query<SalesLookupsDto, void>({
      query: () => ({ url: `${base}/lookups` }),
      providesTags: [{ type: 'Sales', id: 'LOOKUPS' }],
    }),
    // 200: the caller's visible Contacts companies, in-pipeline first, then by name. No tag: it is a short-lived search.
    searchSalesCompanies: builder.query<SalesCompanyPickerDto, SalesCompanySearch>({
      query: ({ search, limit, notInPipeline }) => {
        const params: Record<string, string | number | boolean> = {};
        if (search?.trim()) params.Search = search.trim();
        if (limit) params.Limit = limit;
        if (notInPipeline) params.NotInPipeline = true;
        return { url: `${base}/companies`, params };
      },
      keepUnusedDataFor: 20,
    }),
  }),
});

export const { useGetSalesLookupsQuery, useSearchSalesCompaniesQuery } = salesLookupsApi;

import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { KpiStandardCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/KpiStandardCreateDto';
import type { KpiStandardDto } from '@/client-side.Commons/dataLayer/open-api/models/KpiStandardDto';
import type { KpiStandardPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/KpiStandardPatchDto';

// api-server's KpiStandardsController (/api/company/kpi-standards): one target per KPI per company. The KPI catalog is fixed in code (server and portal), not an endpoint.
// Any member of the company may call. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.KpiKey, Unit, GoalId, NumberValue, TimeValue), NoCompany (writes only; reads answer []);
//   404 KpiStandardNotFound (also a row whose key left the catalog, for PATCH); 409 KpiAlreadyAdded (errors.KpiKey), KpiStandardChanged (the list reloads).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'company/kpi-standards';

const LIST_TAG = { type: 'KpiStandards', id: 'LIST' } as const;

export type { KpiStandardDto, KpiStandardCreateDto, KpiStandardPatchDto };

export const kpiStandardsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every row of the company by id, including rows whose key left the catalog (the page ignores them).
    getKpiStandards: builder.query<KpiStandardDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the new row. A repeat answers 409 KpiAlreadyAdded; the list refresh then shows the row.
    createKpiStandard: builder.mutation<KpiStandardDto, KpiStandardCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    // 200: the full row after the change. Does NOT invalidate on success: the user is typing in the table and a refetch would reset the inputs;
    // the response replaces the row in the cached list. On an error (404, 409 ...Changed) the list reloads.
    patchKpiStandard: builder.mutation<KpiStandardDto, { id: number; patch: KpiStandardPatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(kpiStandardsApi.util.updateQueryData('getKpiStandards', undefined, (rows) => {
            const at = rows.findIndex((r) => r.Id === id);
            if (at >= 0) rows[at] = data;
          }));
        } catch {
          dispatch(kpiStandardsApi.util.invalidateTags([LIST_TAG]));
        }
      },
    }),
    // 204: nothing. A repeat answers 404 KpiStandardNotFound (already gone), so the list reloads on an error too.
    deleteKpiStandard: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 204: Clear all, including rows whose key left the catalog. Repeatable.
    clearKpiStandards: builder.mutation<void, void>({
      query: () => ({ url: base, method: 'DELETE' }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const {
  useGetKpiStandardsQuery,
  useCreateKpiStandardMutation,
  usePatchKpiStandardMutation,
  useDeleteKpiStandardMutation,
  useClearKpiStandardsMutation,
} = kpiStandardsApi;

import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { RoadsideDispatchOptionsDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideDispatchOptionsDto';
import type { RoadsideMemberDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideMemberDto';
import type { RoadsideProviderDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideProviderDto';
import type { RoadsideProviderSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideProviderSaveDto';
import type { RoadsideSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideSettingsDto';
import type { RoadsideSettingsSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideSettingsSaveDto';

export type { RoadsideDispatchOptionsDto, RoadsideMemberDto, RoadsideProviderDto, RoadsideProviderSaveDto, RoadsideSettingsDto, RoadsideSettingsSaveDto };

// api-server's RoadsideSettingsController (/api/roadside/settings). Errors: 400 ValidationFailed (errors.<field>), 404 ProviderNotFound,
// 409 SettingsChanged or NameInUse. Adding a provider is [Idempotent].
const base = APP_CONFIG.BASE_API_URL + 'roadside/settings';

export const roadsideSettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoadsideSettings: builder.query<RoadsideSettingsDto, void>({
      query: () => base,
      providesTags: ['RoadsideSettings'],
    }),
    saveRoadsideSettings: builder.mutation<RoadsideSettingsDto, RoadsideSettingsSaveDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      // Also after an error: somebody else may have saved, or the answer was lost. The page keeps what the user changed.
      invalidatesTags: ['RoadsideSettings'],
    }),
    createRoadsideProvider: builder.mutation<RoadsideProviderDto, { body: RoadsideProviderSaveDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/providers`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['RoadsideSettings'],
    }),
    updateRoadsideProvider: builder.mutation<RoadsideProviderDto, { id: number; body: RoadsideProviderSaveDto }>({
      query: ({ id, body }) => ({ url: `${base}/providers/${id}`, method: 'PUT', body }),
      invalidatesTags: ['RoadsideSettings'],
    }),
    getRoadsideDispatchOptions: builder.query<RoadsideDispatchOptionsDto, void>({
      query: () => `${base}/dispatch-options`,
      providesTags: ['RoadsideSettings'],
    }),
  }),
});

export const {
  useGetRoadsideSettingsQuery,
  useSaveRoadsideSettingsMutation,
  useCreateRoadsideProviderMutation,
  useUpdateRoadsideProviderMutation,
  useGetRoadsideDispatchOptionsQuery,
} = roadsideSettingsApi;

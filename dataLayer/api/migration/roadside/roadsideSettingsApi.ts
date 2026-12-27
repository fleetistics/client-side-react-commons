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

// The page and the dispatch options are tagged apart: a save puts its answer into the page's cache and reads only the options again.
const PAGE = { type: 'RoadsideSettings' as const, id: 'page' };
const OPTIONS = { type: 'RoadsideSettings' as const, id: 'options' };

/** A version is a number that only grows; "" is "nothing saved yet". */
const versionOf = (page: RoadsideSettingsDto) => BigInt(page.Version || '0');

export const roadsideSettingsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoadsideSettings: builder.query<RoadsideSettingsDto, void>({
      query: () => base,
      providesTags: [PAGE],
    }),
    saveRoadsideSettings: builder.mutation<RoadsideSettingsDto, RoadsideSettingsSaveDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // The answer is the whole page. A read that is still under way may be from before the save, so it is checked again when it has arrived.
          const older = dispatch(roadsideSettingsApi.util.getRunningQueryThunk('getRoadsideSettings', undefined));
          const keep = () => dispatch(roadsideSettingsApi.util.updateQueryData('getRoadsideSettings', undefined,
            (current) => (versionOf(current) > versionOf(data) ? current : data)));
          keep();
          dispatch(roadsideSettingsApi.util.invalidateTags([OPTIONS]));
          if (older) {
            await older;
            keep();
          }
        } catch {
          // Somebody else may have saved, or the answer was lost: read what is stored now. The page keeps what the user changed.
          dispatch(roadsideSettingsApi.util.invalidateTags(['RoadsideSettings']));
        }
      },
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
      providesTags: [OPTIONS],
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

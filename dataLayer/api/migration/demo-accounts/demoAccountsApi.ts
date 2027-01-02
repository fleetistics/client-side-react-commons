import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { DemoAccountCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoAccountCreateDto';
import type { DemoAccountDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoAccountDetailDto';
import type { DemoAccountListDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoAccountListDto';
import type { DemoAccountRowDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoAccountRowDto';
import type { DemoInviteDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoInviteDto';
import type { DemoInviteResultDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoInviteResultDto';
import type { DemoProfileDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoProfileDto';
import type { DemoSectorDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoSectorDto';
import type { DemoSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/DemoSettingsDto';
import type { MyDemoDto } from '@/client-side.Commons/dataLayer/open-api/models/MyDemoDto';

export type { DemoAccountCreateDto, DemoAccountDetailDto, DemoAccountListDto, DemoAccountRowDto, DemoInviteDto, DemoInviteResultDto, DemoProfileDto, DemoSectorDto, DemoSettingsDto, MyDemoDto };

export type DemoStatusFilter = 'active' | 'ending' | 'expired' | 'all';

// api-server's DemoAccountsController (/api/demo-accounts, the operator's staff) and MyDemoController (/mine, every user).
// Errors: 400 ValidationFailed (errors.<field>), 403 NotSiteOwner, 404 DemoNotFound, 409 DemoChanged, DemoNotReady,
// DemoNotRunning, DemoNotCreated.
const base = APP_CONFIG.BASE_API_URL + 'demo-accounts';
const once = { retryCondition: () => false };

export const demoAccountsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => {
    /** A change answers with the whole demo: it goes into the demo's cache at once, so that the next change has its version. */
    const keep = (dispatch: (action: never) => unknown, demo: DemoAccountDetailDto) =>
      dispatch(demoAccountsApi.util.upsertQueryData('getDemo', demo.Id!, demo) as never);
    const keepDemo = async (
      _: unknown,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      { dispatch, queryFulfilled }: { dispatch: any; queryFulfilled: PromiseLike<{ data: DemoAccountDetailDto }> },
    ) => {
      try {
        keep(dispatch, (await queryFulfilled).data);
      } catch {
        // The page shows the error; the tags read everything again.
      }
    };

    return {
      getDemos: builder.query<DemoAccountListDto, { search?: string; status: DemoStatusFilter; page: number }>({
        query: (params) => ({ url: base, params }),
        providesTags: ['DemoAccounts'],
      }),
      getDemo: builder.query<DemoAccountDetailDto, number>({
        query: (id) => ({ url: `${base}/${id}` }),
        providesTags: ['DemoAccounts'],
      }),
      getDemoProfiles: builder.query<DemoProfileDto[], void>({ query: () => ({ url: `${base}/profiles` }), keepUnusedDataFor: 3600 }),
      getDemoIndustries: builder.query<DemoSectorDto[], void>({ query: () => ({ url: `${base}/industries` }), keepUnusedDataFor: 3600 }),
      getDemoSettings: builder.query<DemoSettingsDto, void>({ query: () => ({ url: `${base}/settings` }), providesTags: ['DemoAccounts'] }),
      saveDemoSettings: builder.mutation<DemoSettingsDto, DemoSettingsDto>({
        query: (body) => ({ url: `${base}/settings`, method: 'PUT', body }),
        extraOptions: once,
        async onQueryStarted(_, { dispatch, queryFulfilled }) {
          try {
            const { data } = await queryFulfilled;
            dispatch(demoAccountsApi.util.upsertQueryData('getDemoSettings', undefined, data));
          } catch {
            // The page shows the error.
          }
        },
        invalidatesTags: ['DemoAccounts'],
      }),
      createDemo: builder.mutation<DemoAccountDetailDto, DemoAccountCreateDto>({
        query: (body) => ({ url: base, method: 'POST', body }),
        extraOptions: once,
        // Also after an error: a demo that could not be made is listed as failed.
        invalidatesTags: ['DemoAccounts'],
      }),
      endDemo: builder.mutation<DemoAccountDetailDto, { id: number; version: number }>({
        query: ({ id, version }) => ({ url: `${base}/${id}/end`, method: 'POST', body: { Version: version } }),
        extraOptions: once,
        onQueryStarted: keepDemo,
        invalidatesTags: ['DemoAccounts'],
      }),
      extendDemo: builder.mutation<DemoAccountDetailDto, { id: number; version: number }>({
        query: ({ id, version }) => ({ url: `${base}/${id}/extend`, method: 'POST', body: { Version: version } }),
        extraOptions: once,
        onQueryStarted: keepDemo,
        invalidatesTags: ['DemoAccounts'],
      }),
      inviteToDemo: builder.mutation<DemoInviteResultDto, { id: number; body: DemoInviteDto }>({
        query: ({ id, body }) => ({ url: `${base}/${id}/invitation`, method: 'POST', body }),
        extraOptions: once,
        async onQueryStarted(_, { dispatch, queryFulfilled }) {
          try {
            keep(dispatch as never, (await queryFulfilled).data.Demo!);
          } catch {
            // The dialog shows the error.
          }
        },
        invalidatesTags: ['DemoAccounts'],
      }),
      getMyDemo: builder.query<MyDemoDto, void>({ query: () => ({ url: `${base}/mine` }) }),
    };
  },
});

export const {
  useGetDemosQuery, useGetDemoQuery, useGetDemoProfilesQuery, useGetDemoIndustriesQuery, useGetDemoSettingsQuery, useSaveDemoSettingsMutation, useCreateDemoMutation,
  useEndDemoMutation, useExtendDemoMutation, useInviteToDemoMutation, useGetMyDemoQuery,
} = demoAccountsApi;

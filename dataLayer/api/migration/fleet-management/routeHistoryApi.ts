import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { RouteHistoryChoiceDto } from '@/client-side.Commons/dataLayer/open-api/models/RouteHistoryChoiceDto';
import type { RouteHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/RouteHistoryDto';
import type { RouteHistoryRouteDto } from '@/client-side.Commons/dataLayer/open-api/models/RouteHistoryRouteDto';
import type { RouteHistorySettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/RouteHistorySettingsDto';
import type { RouteHistoryStopDto } from '@/client-side.Commons/dataLayer/open-api/models/RouteHistoryStopDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { RouteHistoryChoiceDto, RouteHistoryDto, RouteHistoryRouteDto, RouteHistorySettingsDto, RouteHistoryStopDto };

export type RouteHistoryTimeframe = 'hour' | 'today' | 'yesterday' | '7d' | '30d' | 'custom';
/** from and to are days (yyyy-MM-dd), only with timeframe custom. */
export type RouteHistoryQuery = { deviceIds: number[]; timeframe: RouteHistoryTimeframe; from?: string; to?: string };

// api-server's RouteHistoryController (/api/fleet/route-history). Follows the map: 403 CompanyMapForbidden, 410 CompanyMapGone. Changing the switch and deleting:
// 403 RouteHistoryForbidden for who is not an Administrator.
const base = APP_CONFIG.BASE_API_URL + 'fleet/route-history';
const SETTINGS = { type: 'Role', id: 'ROUTE_HISTORY_SETTINGS' } as const;
const DATA = { type: 'Role', id: 'ROUTE_HISTORY' } as const;

export const routeHistoryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRouteHistorySettings: builder.query<RouteHistorySettingsDto, void>({
      query: () => `${base}/settings`,
      providesTags: [SETTINGS],
    }),
    setRouteHistory: builder.mutation<RouteHistorySettingsDto, boolean>({
      query: (on) => ({ url: `${base}/settings`, method: 'PUT', body: { IsOn: on } }),
      invalidatesTags: [SETTINGS, DATA],
      extraOptions: { retryCondition: () => false },
    }),
    deleteRouteHistory: builder.mutation<void, void>({
      query: () => ({ url: `${base}/delete`, method: 'POST' }),
      invalidatesTags: [DATA],
      extraOptions: { retryCondition: () => false },
    }),
    getRouteHistoryChoices: builder.query<RouteHistoryChoiceDto[], void>({
      query: () => `${base}/choices`,
      providesTags: [DATA],
    }),
    getRouteHistory: builder.query<RouteHistoryDto, RouteHistoryQuery>({
      query: ({ deviceIds, timeframe, from, to }) => {
        const params = new URLSearchParams({ timeframe });
        deviceIds.forEach((id) => params.append('deviceIds', String(id)));
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        return `${base}?${params.toString()}`;
      },
      providesTags: [DATA],
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useGetRouteHistorySettingsQuery, useSetRouteHistoryMutation, useDeleteRouteHistoryMutation, useGetRouteHistoryChoicesQuery, useGetRouteHistoryQuery,
} = routeHistoryApi;

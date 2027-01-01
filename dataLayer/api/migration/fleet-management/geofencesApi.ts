import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FleetGeofenceActivityDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGeofenceActivityDto';
import type { FleetGeofenceCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGeofenceCreateDto';
import type { FleetGeofenceDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGeofenceDto';
import type { FleetGeofenceListDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGeofenceListDto';
import type { FleetGeofencePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGeofencePatchDto';

// api-server's GeofencesController (/api/fleet/geofences): the zones of the caller's company and the crossings recorded for them (Fleet > Geofences).
// Any member of the company may call. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Name, TypeId, AlertOnId, Geometry.*, AppliesTo.*), FleetGroupNotFound (errors."AppliesTo.FleetGroupId"), AssetNotFound (errors."AppliesTo.AssetIds");
//   404 GeofenceNotFound; 409 GeofenceChanged. 401 is handled by the shared API layer. Every write reloads the list, also after an error: the request may still have been saved.
const base = APP_CONFIG.BASE_API_URL + 'fleet/geofences';

const LIST_TAG = { type: 'Geofences', id: 'LIST' } as const;

export type { FleetGeofenceActivityDto, FleetGeofenceCreateDto, FleetGeofenceDto, FleetGeofenceListDto, FleetGeofencePatchDto };

export const geofencesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the company's zones by id, and AssetBounds (absent when no asset has a usable position).
    getGeofences: builder.query<FleetGeofenceListDto, void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 200: today's counts in the company's time zone and the latest 50 events. Polled by the page.
    getGeofenceActivity: builder.query<FleetGeofenceActivityDto, { show?: 'today' | 'alerts' } | void>({
      // `show` picks the latest events from today's, or from today's alerts; the counts stay.
      query: (params) => ({ url: `${base}/activity`, params: params?.show ? { show: params.show } : undefined }),
    }),
    // 201: the zone. [Idempotent]: `key` is a GUID made once per dialog and sent as the Idempotency-Key header (a retry resends it; renewed after a final answer).
    createGeofence: builder.mutation<FleetGeofenceDto, FleetGeofenceCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: the zone after the change; only the fields sent change, Geometry and AppliesTo as whole objects.
    patchGeofence: builder.mutation<FleetGeofenceDto, { geofenceId: number; patch: FleetGeofencePatchDto }>({
      query: ({ geofenceId, patch }) => ({ url: `${base}/${geofenceId}`, method: 'PATCH', body: patch }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 204: nothing; the zone's events stay. A repeat answers 404 GeofenceNotFound.
    deleteGeofence: builder.mutation<void, number>({
      query: (geofenceId) => ({ url: `${base}/${geofenceId}`, method: 'DELETE' }),
      invalidatesTags: () => [LIST_TAG],
    }),
  }),
});

export const { useGetGeofencesQuery, useGetGeofenceActivityQuery, useCreateGeofenceMutation, usePatchGeofenceMutation, useDeleteGeofenceMutation } = geofencesApi;

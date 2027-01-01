import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FleetGroupCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGroupCreateDto';
import type { FleetGroupDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGroupDto';
import type { FleetGroupPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetGroupPatchDto';

// api-server's FleetGroupsController (/api/fleet/groups): the named, coloured asset groups of the caller's company (Fleet > Groups). An asset is in at most one group.
// Any member of the company may call. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Name, Description, Color); 404 FleetGroupNotFound, AssetNotFound; 409 FleetGroupChanged (the list reloads).
// An asset row and record also show their group, so the writes that change it reload the assets.
// 401 is handled by the shared API layer. Every write reloads the list, also after an error: the request may still have been saved.
const base = APP_CONFIG.BASE_API_URL + 'fleet/groups';

const LIST_TAG = { type: 'FleetGroups', id: 'LIST' } as const;

export type { FleetGroupDto, FleetGroupCreateDto, FleetGroupPatchDto };

export const fleetGroupsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the company's groups by id, each with the ids of its assets (Sold ones included).
    getFleetGroups: builder.query<FleetGroupDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the group. [Idempotent]: `key` is a GUID made once per dialog and sent as the Idempotency-Key header (a retry resends it; renewed after a final answer).
    createFleetGroup: builder.mutation<FleetGroupDto, FleetGroupCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: the group after the change; only the fields sent change.
    patchFleetGroup: builder.mutation<FleetGroupDto, { groupId: number; patch: FleetGroupPatchDto }>({
      query: ({ groupId, patch }) => ({ url: `${base}/${groupId}`, method: 'PATCH', body: patch }),
      invalidatesTags: () => [LIST_TAG, 'Assets'],
    }),
    // 204: nothing; the group's assets become unassigned. A repeat answers 404 FleetGroupNotFound.
    deleteFleetGroup: builder.mutation<void, number>({
      query: (groupId) => ({ url: `${base}/${groupId}`, method: 'DELETE' }),
      invalidatesTags: () => [LIST_TAG, 'Assets'],
    }),
    // 204: nothing. Puts the asset in the group (out of any other), or with groupId null takes it out of its group. A repeat answers 204 again.
    // `answeredAt` is taken before the reload of the invalidated list starts, so a list request that started at or after it carries the move.
    moveFleetAsset: builder.mutation<{ answeredAt: number }, { assetId: number; groupId: number | null }>({
      query: ({ assetId, groupId }) =>
        groupId === null ? { url: `${base}/assets/${assetId}`, method: 'DELETE' } : { url: `${base}/${groupId}/assets/${assetId}`, method: 'PUT' },
      transformResponse: () => ({ answeredAt: Date.now() }),
      invalidatesTags: () => [LIST_TAG, 'Assets'],
    }),
  }),
});

export const { useGetFleetGroupsQuery, useCreateFleetGroupMutation, usePatchFleetGroupMutation, useDeleteFleetGroupMutation, useMoveFleetAssetMutation } = fleetGroupsApi;

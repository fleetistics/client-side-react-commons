import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { JoinMissionRequestData } from '@/client-side.Commons/dataLayer/open-api/models/JoinMissionRequestData';
import type { MissionCreatePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionCreatePatchDto';
import type { MissionPrimaryTargetUserAssignDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserAssignDto';
import type { MissionPrimaryTargetUserDto } from '@/client-side.Commons/dataLayer/open-api/models/MissionPrimaryTargetUserDto';
import { MissionContextService } from '@/client-side.Commons/services/missions/missionContextService';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FullMissionDto } from '@/client-side.Commons/dataLayer/open-api';

// Mirrors api-server's MissionController (/api/mission). Types are generated from the OpenAPI.
// The mission being set up ("creating") is cached under getCreatingMission; the mutations keep that cache in sync.
const mission = APP_CONFIG.BASE_API_URL + 'mission';

/**
 * The mission being set up: the server's FullMissionDto, plus the primary target user this client puts into the cached copy
 * after assigning one (the server's creating view does not carry it yet, so a refetch leaves it out).
 */
export type MissionCreateResult = FullMissionDto & { PrimaryTargetUser?: MissionPrimaryTargetUserDto };

/** After leaving/closing: stop the mission context and clear the cached active mission. */
async function clearActiveMissionOnSuccess(
  _arg: void,
  { dispatch, queryFulfilled }: { dispatch: (action: any) => unknown; queryFulfilled: Promise<unknown> },
) {
  try {
    await queryFulfilled;
  } catch {
    return;
  }
  MissionContextService.Stop();
  dispatch(missionApi.util.upsertQueryData('getActiveMission', undefined, null));
}

export const missionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /api/mission/creating - the mission the current user is still setting up. 204 (null here) when there is none.
    getCreatingMission: builder.query<FullMissionDto | null, void>({
      query: () => `${mission}/creating`,
      transformResponse: (response: FullMissionDto | null | undefined) => response ?? null,
    }),

    // GET /api/mission/active - the active mission of the current user's company. 204 (null here) when there is none
    // (or the user has no active company).
    getActiveMission: builder.query<FullMissionDto | null, void>({
      query: () => `${mission}/active`,
      transformResponse: (response: FullMissionDto | null | undefined) => response ?? null,
    }),

    // POST /api/mission - creates a mission; Mission.Name is required (400 otherwise). Answers 201 with the new mission id.
    // On success the creating mission is reloaded.
    createMission: builder.mutation<number, MissionCreatePatchDto>({
      // The patch can carry the creator's user data: the cached current user is stale after it.
      invalidatesTags: [{ type: 'User', id: 'ME' }],
      query: (body) => ({ url: mission, method: 'POST', body }),
      async onQueryStarted(_body, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          return;
        }
        void dispatch(missionApi.endpoints.getCreatingMission.initiate(undefined, { forceRefetch: true }));
      },
    }),

    // PATCH /api/mission/{missionId} - changes the creating mission (omitted fields stay unchanged). Answers 200 with the
    // updated creating mission, which replaces the cached one.
    patchCreatingMission: builder.mutation<FullMissionDto, { missionId: number; patch: MissionCreatePatchDto }>({
      // The patch can carry the creator's user data: the cached current user is stale after it.
      invalidatesTags: [{ type: 'User', id: 'ME' }],
      query: ({ missionId, patch }) => ({ url: `${mission}/${missionId}`, method: 'PATCH', body: patch }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        let result: FullMissionDto;
        try {
          result = (await queryFulfilled).data;
        } catch {
          return;
        }
        dispatch(missionApi.util.upsertQueryData('getCreatingMission', undefined, result));
      },
    }),

    // PATCH /api/mission/{missionId} on the active mission (creator edit). The cached active mission is refreshed afterwards.
    patchActiveMission: builder.mutation<FullMissionDto, { missionId: number; patch: MissionCreatePatchDto }>({
      // The patch can carry the creator's user data: the cached current user is stale after it.
      invalidatesTags: [{ type: 'User', id: 'ME' }],
      query: ({ missionId, patch }) => ({ url: `${mission}/${missionId}`, method: 'PATCH', body: patch }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          return;
        }
        void dispatch(missionApi.endpoints.getActiveMission.initiate(undefined, { forceRefetch: true }));
      },
    }),

    // PUT /api/mission/{missionId}/primary-target-user - assigns the primary target user (an existing one is replaced).
    // Answers 200 with the assignment.
    // An empty body (no TargetUserId) removes the current primary target.
    assignPrimaryTargetUser: builder.mutation<MissionPrimaryTargetUserDto, { missionId: number; body: Partial<MissionPrimaryTargetUserAssignDto> }>({
      query: ({ missionId, body }) => ({ url: `${mission}/${missionId}/primary-target-user`, method: 'PUT', body }),
      // The mission context is polled, not in the RTK cache - push the result in so the map updates at once.
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data) MissionContextService.SetPrimaryTarget(data);
          else MissionContextService.SetFullRefreshIsNeeded(); // no dto to apply - reload the context to be safe
        } catch {
          // the caller sees the error via the mutation result
        }
      },
    }),

    // POST /api/mission/{missionId}/start - starts the mission. Answers 204. The mission is no longer "creating",
    // so the cached creating mission is cleared.
    startMission: builder.mutation<void, number>({
      query: (missionId) => ({ url: `${mission}/${missionId}/start`, method: 'POST' }),
      async onQueryStarted(_id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {
          return;
        }
        dispatch(missionApi.util.upsertQueryData('getCreatingMission', undefined, null));
      },
    }),

    // POST /api/mission/join - joins a mission by its join key. Answers 204.
    // Errors are ProblemDetails: 404 wrong key, 409 a rule says no (e.g. already joined).
    joinMissionByKey: builder.mutation<void, JoinMissionRequestData>({
      query: (body) => ({ url: `${mission}/join`, method: 'POST', body }),
    }),

    // POST /api/mission/leave - removes the current user from their mission. Answers 204 (404 when they are in none).
    // The cached active mission is cleared and the mission context stopped.
    leaveMission: builder.mutation<void, void>({
      query: () => ({ url: `${mission}/leave`, method: 'POST' }),
      onQueryStarted: clearActiveMissionOnSuccess,
    }),

    // POST /api/mission/complete - closes (completes) the active mission of the user's company. Answers 204
    // (404 when there is none). The cached active mission is cleared and the mission context stopped.
    closeMission: builder.mutation<void, void>({
      query: () => ({ url: `${mission}/complete`, method: 'POST' }),
      onQueryStarted: clearActiveMissionOnSuccess,
    }),
  }),
});

export const {
  useGetCreatingMissionQuery,
  useLazyGetCreatingMissionQuery,
  useGetActiveMissionQuery,
  useLazyGetActiveMissionQuery,
  useCreateMissionMutation,
  usePatchCreatingMissionMutation,
  usePatchActiveMissionMutation,
  useAssignPrimaryTargetUserMutation,
  useStartMissionMutation,
  useJoinMissionByKeyMutation,
  useLeaveMissionMutation,
  useCloseMissionMutation,
} = missionApi;

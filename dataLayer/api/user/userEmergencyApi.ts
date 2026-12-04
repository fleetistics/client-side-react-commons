import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_URLS } from '@/client-side.Impl/config/app-urls';

import { MissionContextService } from '@/client-side.Commons/services/missions/missionContextService';
import type { CompleteUserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/CompleteUserEmergencyAlertDto';
import type { CreateUserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/CreateUserEmergencyAlertDto';
import type { UserEmergencyAlertDto } from '@/client-side.Commons/dataLayer/open-api/models/UserEmergencyAlertDto';

export type CompleteUserEmergencyAlertArgs = { userId: number; body?: CompleteUserEmergencyAlertDto };

export type CreateUserEmergencyAlertArgs = { userId: number; body?: CreateUserEmergencyAlertDto };

export const userEmergencyApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** POST /api/users/{userId}/emergency-alert - raises an SOS on behalf of another user. */
    createUserEmergencyAlert: builder.mutation<UserEmergencyAlertDto, CreateUserEmergencyAlertArgs>({
      query: ({ userId, body }) => ({
        url: APP_URLS.createUserEmergencyAlertUrl(userId),
        method: 'POST',
        body: body ?? {},
      }),
      invalidatesTags: [{ type: 'UserEmergencyAlert', id: 'ME' }],
      // Alerts live in MissionContextService (polled), not the RTK cache - push the server's response in
      // so the team list updates without waiting for the next poll.
      onQueryStarted: async (_arg, { queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          MissionContextService.SetEmergencyAlert(data);
        } catch {
          // The caller sees the error via the mutation result.
        }
      },
    }),

    /** POST /api/users/{userId}/emergency-alert/complete - cancels (completes) another user's active SOS. */
    completeUserEmergencyAlert: builder.mutation<UserEmergencyAlertDto, CompleteUserEmergencyAlertArgs>({
      query: ({ userId, body }) => ({
        url: APP_URLS.completeUserEmergencyAlertUrl(userId),
        method: 'POST',
        body: body ?? {},
      }),
      // The mission context (polled) picks up the completed alert; this also refreshes my own alert query.
      invalidatesTags: [{ type: 'UserEmergencyAlert', id: 'ME' }],
      // Alerts live in MissionContextService (polled), not the RTK cache - push the server's response in
      // so the team list updates without waiting for the next poll.
      onQueryStarted: async (_arg, { queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          MissionContextService.SetEmergencyAlert(data);
        } catch {
          // The caller sees the error via the mutation result.
        }
      },
    }),
  }),
});

export const { useCreateUserEmergencyAlertMutation, useCompleteUserEmergencyAlertMutation } = userEmergencyApi;

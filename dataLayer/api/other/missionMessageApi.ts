import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

import { MissionContextService } from '@/client-side.Commons/services/missions/missionContextService';

import type { SendMessageRequestData } from '@/client-side.Commons/dataLayer/open-api/models/SendMessageRequestData';
import type { UserMessageWithReadStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageWithReadStatusDto';

const BASE_MESSAGES_URL = APP_CONFIG.BASE_API_URL + 'mission/messages';

export const missionMessageApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** POST /api/messages - ToUserId omitted broadcasts to the whole company. */
    // Named sendMissionMessage: company/messagesApi also injects a `sendMessage` endpoint into the same apiSlice,
    // and RTK silently keeps whichever is registered first, so this one could be replaced by the wrong URL/body.
    sendMissionMessage: builder.mutation<UserMessageWithReadStatusDto, SendMessageRequestData>({
      query: (body) => ({
        url: BASE_MESSAGES_URL,
        method: 'POST',
        body,
      }),
      // Messages live in MissionContextService (polled), not the RTK cache - push the
      // server's response in so useMissionMessages updates without waiting for the next poll.
      onQueryStarted: async (_arg, { queryFulfilled }) => {
        try {
          const { data } = await queryFulfilled;
          MissionContextService.AddMessage(data);
        } catch {
          // Send failed: the caller sees the error via the mutation result.
        }
      },
    }),

    /** POST /api/messages/{messageId}/read - idempotent; 404 when the message isn't visible to the user. */
    setMessageReadStatus: builder.mutation<void, number>({
      query: (messageId) => ({
        url: `${BASE_MESSAGES_URL}/${messageId}/read`,
        method: 'POST',
      }),
    }),
  }),
});

export const { useSendMissionMessageMutation, useSetMessageReadStatusMutation } = missionMessageApi;

/** Alias for the RTK-generated `useSendMissionMessageMutation`. */
export const useSendMessage = useSendMissionMessageMutation;

/** Alias for the RTK-generated `useSetMessageReadStatusMutation`. */
export const useSetMessageReadStatus = useSetMessageReadStatusMutation;

import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { MessageRecipientDto } from '@/client-side.Commons/dataLayer/open-api/models/MessageRecipientDto';
import type { PatchUserMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/PatchUserMessageDto';
import type { SendUserMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SendUserMessageDto';
import type { UserMessageLookupsDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageLookupsDto';
import type { UserMessageRowDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageRowDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's MessagesController (/api/messages): the messages the caller received and sent, and their own star / read / archive state of each.
// Types are generated from the OpenAPI. Errors are ProblemDetails { title, detail }: 400 bad input (for example an address nobody has), 404 not found.
// Dates are Unix seconds.
const messages = APP_CONFIG.BASE_API_URL + 'mission/messages';

const ALL_TAG = { type: 'Messages', id: 'ALL' } as const;
const LOOKUPS_TAG = { type: 'Messages', id: 'LOOKUPS' } as const;

export const messagesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Categories and priorities. Stable: never invalidated.
    getMessageLookups: builder.query<UserMessageLookupsDto, void>({
      query: () => `${messages}/lookups`,
      providesTags: [LOOKUPS_TAG],
    }),

    // Everything the caller received or sent, newest first (at most 500). The page splits it into Inbox, Sent, Starred and Archived.
    getMessages: builder.query<UserMessageRowDto[], void>({
      query: () => messages,
      providesTags: [ALL_TAG],
    }),

    // People and groups matching the text (name or email) that a message can go to.
    findMessageRecipients: builder.query<MessageRecipientDto[], string>({
      query: (q) => ({ url: `${messages}/recipients`, params: q ? { q } : undefined }),
    }),

    // 201 with the sender's copy. 400 for bad input, including an address nobody has.
    sendMessage: builder.mutation<UserMessageRowDto, SendUserMessageDto>({
      query: (body) => ({ url: messages, method: 'POST', body }),
      invalidatesTags: [ALL_TAG],
    }),

    // Changes only the fields that are sent: starred, read, archived.
    patchMessage: builder.mutation<UserMessageRowDto, { id: number; body: PatchUserMessageDto }>({
      query: ({ id, body }) => ({ url: `${messages}/${id}`, method: 'PATCH', body }),
      invalidatesTags: [ALL_TAG],
    }),
  }),
});

export const {
  useGetMessageLookupsQuery,
  useGetMessagesQuery,
  useFindMessageRecipientsQuery,
  useSendMessageMutation,
  usePatchMessageMutation,
} = messagesApi;

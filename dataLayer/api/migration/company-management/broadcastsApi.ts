import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { BroadcastCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/BroadcastCreateDto';
import type { BroadcastDto } from '@/client-side.Commons/dataLayer/open-api/models/BroadcastDto';
import type { BroadcastListDto } from '@/client-side.Commons/dataLayer/open-api/models/BroadcastListDto';

// api-server's BroadcastsController (/api/company/broadcasts): a message to every active colleague, delivered in the app (nobody is emailed). Any member of the company may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Message), IdempotencyKeyMissing, IdempotencyKeyInvalid, NoRecipients (nobody else in the company, or a user with no company).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'company/broadcasts';

const LIST_TAG = { type: 'Broadcasts', id: 'LIST' } as const;
// The sender's Sent folder changes with a broadcast (the id messagesApi.ts provides).
const MESSAGES_TAG = { type: 'Messages', id: 'ALL' } as const;

export type { BroadcastDto, BroadcastCreateDto, BroadcastListDto };

export const broadcastsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: { RecipientCount (who a broadcast sent now would reach), Items: newest first, at most 100 }.
    getBroadcasts: builder.query<BroadcastListDto, void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the log row. The endpoint is [Idempotent]: `key` is a GUID made once per send attempt by the dialog. It goes in the Idempotency-Key header (not the body), and the shared
    // retry of 5xx and network errors resends the same request, so a retry carries the same key. The server replays the first answer for a reused key whatever the body is,
    // so the dialog makes a new key after any final answer (201 or 4xx) and keeps it only after a result of unknown outcome (network error, timeout, 5xx).
    sendBroadcast: builder.mutation<BroadcastDto, BroadcastCreateDto & { key: string }>({
      query: ({ Message, key }) => ({ url: base, method: 'POST', body: { Message }, headers: { 'Idempotency-Key': key } }),
      // Also on an error: a 400 NoRecipients is a reason to refresh the recipient count.
      invalidatesTags: () => [LIST_TAG, MESSAGES_TAG],
    }),
  }),
});

export const { useGetBroadcastsQuery, useSendBroadcastMutation } = broadcastsApi;

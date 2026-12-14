import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CannedMessageCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/CannedMessageCreateDto';
import type { CannedMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/CannedMessageDto';
import type { CannedMessagePatchDto } from '@/client-side.Commons/dataLayer/open-api/models/CannedMessagePatchDto';
import type { CannedMessageSuggestionsDto } from '@/client-side.Commons/dataLayer/open-api/models/CannedMessageSuggestionsDto';

// api-server's CannedMessagesController (/api/company/canned-messages): the company's pre-written plain-text messages (Messaging composer and Communication). Any member of the company may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Title, errors.Message), NoCompany (a user with no company: writes only; reads answer []);
//   404 CannedMessageNotFound (also a repeated delete); 409 CannedTitleTaken (errors.Title), CannedMessageChanged (someone else changed it: the list reloads).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'company/canned-messages';

const LIST_TAG = { type: 'CannedMessages', id: 'LIST' } as const;

export type { CannedMessageDto, CannedMessageCreateDto, CannedMessagePatchDto };

export const cannedMessagesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the company's messages in creation order.
    getCannedMessages: builder.query<CannedMessageDto[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    // 201: the new message. A repeat after a lost response answers 409 CannedTitleTaken; the list refresh then shows the row.
    createCannedMessage: builder.mutation<CannedMessageDto, CannedMessageCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    // 200: the full message after the change. Only the fields in the patch change. Also invalidates on an error, so a 409 ...Changed reloads.
    patchCannedMessage: builder.mutation<CannedMessageDto, { id: number; patch: CannedMessagePatchDto }>({
      query: ({ id, patch }) => ({ url: `${base}/${id}`, method: 'PATCH', body: patch }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 204: nothing. A repeat answers 404 CannedMessageNotFound (already gone), so the list reloads on an error too.
    deleteCannedMessage: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: () => [LIST_TAG],
    }),
    // 200: { Added, Items }: adds the six suggested messages the company does not have yet. Safe to repeat (Added 0).
    addSuggestedCannedMessages: builder.mutation<CannedMessageSuggestionsDto, void>({
      query: () => ({ url: `${base}/suggested`, method: 'POST' }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const {
  useGetCannedMessagesQuery,
  useCreateCannedMessageMutation,
  usePatchCannedMessageMutation,
  useDeleteCannedMessageMutation,
  useAddSuggestedCannedMessagesMutation,
} = cannedMessagesApi;

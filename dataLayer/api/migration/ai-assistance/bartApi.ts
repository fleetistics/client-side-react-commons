import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { BartActionDto } from '@/client-side.Commons/dataLayer/open-api/models/BartActionDto';
import type { BartAskDto } from '@/client-side.Commons/dataLayer/open-api/models/BartAskDto';
import type { BartCorrectionPutDto } from '@/client-side.Commons/dataLayer/open-api/models/BartCorrectionPutDto';
import type { BartLogPageDto } from '@/client-side.Commons/dataLayer/open-api/models/BartLogPageDto';
import type { BartLogRowDto } from '@/client-side.Commons/dataLayer/open-api/models/BartLogRowDto';
import type { BartStatsDto } from '@/client-side.Commons/dataLayer/open-api/models/BartStatsDto';
import type { BartUserDto } from '@/client-side.Commons/dataLayer/open-api/models/BartUserDto';
import type { BartAskResultDto } from '@/client-side.Commons/dataLayer/open-api/models/BartAskResultDto';
import type { BartRatingDto } from '@/client-side.Commons/dataLayer/open-api/models/BartRatingDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's BartController (/api/bart/*): Ask Bart, the portal's help chat. These are the calls every signed-in user makes
// (ask, rate their own answer, log a chat button) and the staff calls of the AI Query Log (/api/bart/admin/*, Fleetistics staff only).
// Types are generated from the OpenAPI. Errors are ProblemDetails: 400 InvalidQuestion (an empty question; the chat never sends one),
// 400 InvalidRating (the value is not up or down; the chat never sends another), 404 NotFound (the entry is not the caller's; for a
// correction: the entry does not exist), 403 StaffOnly (a staff call by someone who is not staff: the page shows the server's sentence).
// The chat keeps its own conversation in memory. The staff views are cached under the 'AiBart' tag; the chat calls refresh them
// because they change the log.
const LOG_TAG = { type: 'AiBart', id: 'LOG' } as const;
const STATS_TAG = { type: 'AiBart', id: 'STATS' } as const;
const TRAINING_TAG = { type: 'AiBart', id: 'TRAINING' } as const;
const CONVERSATION_TAG = { type: 'AiBart', id: 'CONVERSATION' } as const;

export type { BartUserDto };
export type BartLogQuery = { search?: string; rating?: 'up' | 'down'; offset: number; limit: number };

const base = APP_CONFIG.BASE_API_URL + 'bart';

export const bartApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: { EntryId, ConversationId, Answer }. Bart always answers (without the AI model it uses its built-in answers).
    // apiSlice retries a network error or 5xx twice: a retry after an answer that was lost logs the question a second time in the
    // AI Query Log (the user sees one answer); nothing else is affected.
    askBart: builder.mutation<BartAskResultDto, BartAskDto>({
      query: (body) => ({ url: `${base}/ask`, method: 'POST', body }),
      invalidatesTags: [LOG_TAG, STATS_TAG, CONVERSATION_TAG],
    }),

    // 200: { Rating } is "up", "down" or absent (the same value again clears it). Setting a value is idempotent, so a retry is harmless
    // except that it can toggle a rating off: the chat shows the server's answer, not what it expects.
    rateBartAnswer: builder.mutation<BartRatingDto, { entryId: number; value: 'up' | 'down' }>({
      query: ({ entryId, value }) => ({ url: `${base}/log/${entryId}/rate`, method: 'POST', body: { Value: value } }),
      invalidatesTags: [LOG_TAG, STATS_TAG, CONVERSATION_TAG],
    }),

    // 204. A chat button that is not a question (Open Support Case, Call Support). A retry logs the click twice.
    logBartAction: builder.mutation<void, BartActionDto>({
      query: (body) => ({ url: `${base}/action`, method: 'POST', body }),
      invalidatesTags: [LOG_TAG, STATS_TAG, CONVERSATION_TAG],
    }),

    // ---- staff: AI Query Log ----

    // 200: { Rows, Total, AllCount, UpCount, DownCount }, newest first; the three counts follow the search, not the rating. search matches the question, answer, correction, user and company; rating narrows to thumbs up or down.
    getBartLog: builder.query<BartLogPageDto, BartLogQuery>({
      query: ({ search, rating, offset, limit }) => ({
        url: `${base}/admin/log`,
        params: { ...(search ? { q: search } : {}), ...(rating ? { rating } : {}), offset, limit },
      }),
      providesTags: [LOG_TAG],
    }),

    // 200: the figures of one user of the log, for the profile window. 404 NotFound: the user has no entry.
    getBartUser: builder.query<BartUserDto, number>({
      query: (userId) => `${base}/admin/users/${userId}`,
      providesTags: [LOG_TAG],
    }),

    // 200: the five headline numbers.
    getBartStats: builder.query<BartStatsDto, void>({
      query: () => `${base}/admin/stats`,
      providesTags: [STATS_TAG],
    }),

    // 200: the corrections Bart uses as verified answers, newest first.
    getBartTraining: builder.query<BartLogRowDto[], void>({
      query: () => `${base}/admin/training`,
      providesTags: [TRAINING_TAG],
    }),

    // 200: one conversation in order (questions, answers and chat-button actions).
    getBartConversation: builder.query<BartLogRowDto[], string>({
      query: (conversationId) => `${base}/admin/conversation/${encodeURIComponent(conversationId)}`,
      providesTags: [CONVERSATION_TAG],
    }),

    // 204. Sets, changes or (empty Text) removes the correction on an entry; setting the same value again changes nothing, so a retry is harmless.
    putBartCorrection: builder.mutation<void, { entryId: number; body: BartCorrectionPutDto }>({
      query: ({ entryId, body }) => ({ url: `${base}/admin/log/${entryId}/correction`, method: 'PUT', body }),
      invalidatesTags: [LOG_TAG, STATS_TAG, TRAINING_TAG, CONVERSATION_TAG],
    }),
  }),
});

export const {
  useAskBartMutation, useRateBartAnswerMutation, useLogBartActionMutation,
  useGetBartLogQuery, useGetBartUserQuery, useGetBartStatsQuery, useGetBartTrainingQuery, useGetBartConversationQuery, usePutBartCorrectionMutation,
} = bartApi;

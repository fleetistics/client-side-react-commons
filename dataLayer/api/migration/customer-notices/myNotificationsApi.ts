import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MyMessagingNoticeDto } from '@/client-side.Commons/dataLayer/open-api/models/MyMessagingNoticeDto';
import type { MyNotificationDto } from '@/client-side.Commons/dataLayer/open-api/models/MyNotificationDto';
import type { MyNotificationPageDto } from '@/client-side.Commons/dataLayer/open-api/models/MyNotificationPageDto';
import type { MyNotificationPatchDto } from '@/client-side.Commons/dataLayer/open-api/models/MyNotificationPatchDto';
import type { MyNotificationStatusDto } from '@/client-side.Commons/dataLayer/open-api/models/MyNotificationStatusDto';

// api-server's MyNotificationsController (/api/my-notifications): the bell and the windows of the signed-in person in the company of the session.
// 404 NotificationNotFound for anything that is not theirs. CreationDate is unix seconds. Repeats change nothing.
const base = APP_CONFIG.BASE_API_URL + 'my-notifications';

export type { MyMessagingNoticeDto, MyNotificationDto, MyNotificationPageDto, MyNotificationStatusDto };

const MINE = { type: 'Notifications', id: 'MINE' } as const;

export const myNotificationsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // The only call that is repeated.
    getMyNotificationStatus: builder.query<MyNotificationStatusDto, void>({
      query: () => ({ url: `${base}/status` }),
      providesTags: [MINE],
    }),
    getMyNotifications: builder.query<MyNotificationPageDto, { before?: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: [MINE],
    }),
    // The same notifications as the bell, as Messaging lists them.
    getMyMessagingNotices: builder.query<MyMessagingNoticeDto[], void>({
      query: () => ({ url: `${base}/messaging` }),
      providesTags: [MINE],
    }),
    // Changes only the fields that are sent.
    patchMyNotification: builder.mutation<void, { id: number; body: MyNotificationPatchDto }>({
      query: ({ id, body }) => ({ url: `${base}/${id}`, method: 'PATCH', body }),
      invalidatesTags: [MINE],
    }),
    setMyNotificationRead: builder.mutation<void, { id: number; read: boolean }>({
      query: ({ id, read }) => ({ url: `${base}/${id}`, method: 'PATCH', body: { IsRead: read } }),
      invalidatesTags: [MINE],
    }),
    readAllMyNotifications: builder.mutation<void, number>({
      query: (upToId) => ({ url: `${base}/read-all`, method: 'POST', body: { UpToId: upToId } }),
      invalidatesTags: [MINE],
    }),
    dismissMyNotification: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}/dismiss`, method: 'POST' }),
      invalidatesTags: [MINE],
    }),
  }),
});

export const {
  useGetMyNotificationStatusQuery, useGetMyNotificationsQuery, useSetMyNotificationReadMutation, useReadAllMyNotificationsMutation, useDismissMyNotificationMutation,
  useGetMyMessagingNoticesQuery, usePatchMyNotificationMutation,
} = myNotificationsApi;

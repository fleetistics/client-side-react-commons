import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { LockedMenuItemDto } from '@/client-side.Commons/dataLayer/open-api/models/LockedMenuItemDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { LockedMenuItemDto };

// api-server's LockedMenuController: the items of the company's menu the caller's role does not open. Display only.
export const lockedMenuApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getLockedMenu: builder.query<LockedMenuItemDto[], void>({
      query: () => APP_CONFIG.BASE_API_URL + 'menu/my/locked',
      providesTags: ['Menu'],
    }),
  }),
});

export const { useGetLockedMenuQuery } = lockedMenuApi;

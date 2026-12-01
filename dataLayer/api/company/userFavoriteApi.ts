import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// Mirrors api-server's UserFavoriteController (/api/mission/favorite-users): the users the current user marked as favorite in
// their current company.
const favoriteUsers = APP_CONFIG.BASE_API_URL + 'mission/favorite-users';

const FAVORITES_TAG = { type: 'UserFavorite', id: 'LIST' } as const;

// Mirrors SetFavoriteUserRequestData.
export type SetFavoriteUserRequest = {
  // The user to add to / remove from the favorites.
  UserId: number;
  // true adds the user to favorites, false removes them.
  IsFavorite: boolean;
};

export const userFavoriteApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Ids of the favorite users; empty when the user has no active company.
    getMyFavoriteUserIds: builder.query<number[], void>({
      query: () => favoriteUsers,
      providesTags: [FAVORITES_TAG],
    }),

    // 204 on success. 400 when there is no active company or the user id is invalid.
    setFavoriteUser: builder.mutation<void, SetFavoriteUserRequest>({
      query: (body) => ({ url: favoriteUsers, method: 'POST', body }),
      invalidatesTags: [FAVORITES_TAG],
    }),
  }),
});

export const { useGetMyFavoriteUserIdsQuery, useSetFavoriteUserMutation } = userFavoriteApi;

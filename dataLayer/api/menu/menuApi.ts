import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { MyMenuDto } from '@/client-side.Commons/dataLayer/open-api/models/MyMenuDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

const BASE_MENU_URL = APP_CONFIG.BASE_API_URL + 'menu';

export const menuApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // What the signed-in user's role may use in their company: the menu as a tree and every page they may open (api-server MenuController;
    // type generated from its OpenAPI). The portal builds its sidebar and its routes from it.
    getMyMenu: builder.query<MyMenuDto, void>({
      query: () => BASE_MENU_URL + '/my',
      // Belongs to one user: never keep it around for the next one to find after a logout.
      keepUnusedDataFor: 0,
      providesTags: [{ type: 'Menu' }],
    }),
  }),
});

export const { useGetMyMenuQuery } = menuApi;

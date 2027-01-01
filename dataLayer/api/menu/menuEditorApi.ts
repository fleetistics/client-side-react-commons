import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { ApplicationPageDto } from '@/client-side.Commons/dataLayer/open-api/models/ApplicationPageDto';
import type { MenuEditorDto } from '@/client-side.Commons/dataLayer/open-api/models/MenuEditorDto';
import type { SaveMenuDto } from '@/client-side.Commons/dataLayer/open-api/models/SaveMenuDto';
import type { SyncPagesDto } from '@/client-side.Commons/dataLayer/open-api/models/SyncPagesDto';
import type { SyncPagesResultDto } from '@/client-side.Commons/dataLayer/open-api/models/SyncPagesResultDto';
import type { UpdatePageDto } from '@/client-side.Commons/dataLayer/open-api/models/UpdatePageDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server: PagesAdminController (/api/admin/pages, the page registry), MenuAdminController (/api/admin/menu, the standard menu) and
// CompanyMenuController (/api/company/menu, the caller's company). Types are generated from the OpenAPI. Errors are ProblemDetails:
// 400 invalid menu (detail says what), 409 the menu changed since it was loaded, 404 no standard menu.
// A saved menu changes what GET /api/menu/my returns and which items the Roles screens list, so those tags are invalidated too.
const root = APP_CONFIG.BASE_API_URL + 'admin/';
const companyMenu = APP_CONFIG.BASE_API_URL + 'company/menu';

const PAGES_TAG = { type: 'Pages', id: 'LIST' } as const;
const STANDARD_TAG = { type: 'MenuEditor', id: 'STANDARD' } as const;
const COMPANY_TAG = { type: 'MenuEditor', id: 'COMPANY' } as const;
const AFFECTED = [{ type: 'Menu' }, { type: 'Role' }] as const;

export const menuEditorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAppPages: builder.query<ApplicationPageDto[], number | void>({
      query: (clientApplicationId) => ({ url: root + 'pages', params: clientApplicationId ? { clientApplicationId } : undefined }),
      providesTags: [PAGES_TAG],
    }),
    // The portal sends the page files of its own build; the server adds, restores and marks missing ones.
    syncAppPages: builder.mutation<SyncPagesResultDto, SyncPagesDto>({
      query: (body) => ({ url: root + 'pages/sync', method: 'POST', body }),
      invalidatesTags: [PAGES_TAG, STANDARD_TAG, COMPANY_TAG, { type: 'Menu' }],
    }),
    updateAppPage: builder.mutation<void, { id: number; body: UpdatePageDto }>({
      query: ({ id, body }) => ({ url: root + `pages/${id}`, method: 'PUT', body }),
      invalidatesTags: [PAGES_TAG, STANDARD_TAG, COMPANY_TAG, { type: 'Menu' }],
    }),

    getStandardMenu: builder.query<MenuEditorDto, void>({
      query: () => root + 'menu',
      providesTags: [STANDARD_TAG],
    }),
    saveStandardMenu: builder.mutation<MenuEditorDto, SaveMenuDto>({
      query: (body) => ({ url: root + 'menu', method: 'PUT', body }),
      invalidatesTags: [STANDARD_TAG, COMPANY_TAG, PAGES_TAG, ...AFFECTED],
    }),

    getCompanyMenu: builder.query<MenuEditorDto, void>({
      query: () => companyMenu,
      providesTags: [COMPANY_TAG],
    }),
    saveCompanyMenu: builder.mutation<MenuEditorDto, SaveMenuDto>({
      query: (body) => ({ url: companyMenu, method: 'PUT', body }),
      invalidatesTags: [COMPANY_TAG, PAGES_TAG, ...AFFECTED],
    }),
    // Back to the standard menu.
    resetCompanyMenu: builder.mutation<MenuEditorDto, void>({
      query: () => ({ url: companyMenu, method: 'DELETE' }),
      invalidatesTags: [COMPANY_TAG, PAGES_TAG, ...AFFECTED],
    }),
  }),
});

export const {
  useGetAppPagesQuery,
  useSyncAppPagesMutation,
  useUpdateAppPageMutation,
  useGetStandardMenuQuery,
  useSaveStandardMenuMutation,
  useGetCompanyMenuQuery,
  useSaveCompanyMenuMutation,
  useResetCompanyMenuMutation,
} = menuEditorApi;

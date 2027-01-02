import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { MyDashboardTabsDto } from '@/client-side.Commons/dataLayer/open-api/models/MyDashboardTabsDto';
import type { RoleDashboardTabsDto } from '@/client-side.Commons/dataLayer/open-api/models/RoleDashboardTabsDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { RoleDashboardTabsDto };

/** company: User Management; default: Portal Admin, the defaults; customer: Portal Admin, another company's own role (read only). */
export type DashboardTabsScope = 'company' | 'default' | 'customer';

// api-server's DashboardTabsController and RoleDashboardTabsController: which dashboard tabs a role gets. Errors: 400 ValidationFailed,
// 403 BeyondOwnRights / NotSiteOwner, 404 RoleNotFound. A figure of a tab the role lacks answers 403 DashboardTabOff.
const path: Record<DashboardTabsScope, string> = { company: 'company/roles', default: 'admin/roles', customer: 'admin/customer-roles' };
const url = (scope: DashboardTabsScope, roleId: number) => `${APP_CONFIG.BASE_API_URL}${path[scope]}/${roleId}/dashboard-tabs`;
const MINE = { type: 'Role', id: 'MY_TABS' } as const;
const roleTabs = (roleId: number) => ({ type: 'Role', id: `TABS-${roleId}` }) as const;

export const dashboardTabsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // The list and member tags: a changed, reassigned or deleted role changes the caller's tabs too.
    getMyDashboardTabs: builder.query<MyDashboardTabsDto, void>({
      query: () => `${APP_CONFIG.BASE_API_URL}dashboard/tabs`,
      providesTags: [MINE, { type: 'Role', id: 'LIST' }, { type: 'Role', id: 'USERS' }],
    }),
    getRoleDashboardTabs: builder.query<RoleDashboardTabsDto, { scope: DashboardTabsScope; roleId: number }>({
      query: ({ scope, roleId }) => url(scope, roleId),
      providesTags: (_r, _e, { roleId }) => [roleTabs(roleId), { type: 'Role', id: roleId }],
    }),
    setRoleDashboardTabs: builder.mutation<RoleDashboardTabsDto, { scope: 'company' | 'default'; roleId: number; tabs: string[] }>({
      query: ({ scope, roleId, tabs }) => ({ url: url(scope, roleId), method: 'PUT', body: { Tabs: tabs } }),
      invalidatesTags: (_r, _e, { roleId }) => [MINE, roleTabs(roleId)],
      extraOptions: { retryCondition: () => false },
    }),
  }),
});

export const { useGetMyDashboardTabsQuery, useGetRoleDashboardTabsQuery, useSetRoleDashboardTabsMutation } = dashboardTabsApi;

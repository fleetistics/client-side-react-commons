import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { CustomerRoleListDto } from '@/client-side.Commons/dataLayer/open-api/models/CustomerRoleListDto';
import type { MenuPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/MenuPreviewDto';
import type { RoleMenuPermissionsDto } from '@/client-side.Commons/dataLayer/open-api/models/RoleMenuPermissionsDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type CustomerRoleQuery = { search?: string; sort?: 'company' | 'role' | 'users'; descending?: boolean; page?: number };

// The menu a role of the company sees (display only), and the roles other companies made (site owner only, read only).
export const rolesExtraApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoleMenuPreview: builder.query<MenuPreviewDto, number>({
      query: (roleId) => `${APP_CONFIG.BASE_API_URL}company/roles/${roleId}/menu-preview`,
      keepUnusedDataFor: 0,
    }),
    getCustomerRoles: builder.query<CustomerRoleListDto, CustomerRoleQuery>({
      query: (params) => ({ url: `${APP_CONFIG.BASE_API_URL}admin/customer-roles`, params }),
      providesTags: [{ type: 'Role', id: 'CUSTOMER' }],
    }),
    getCustomerRoleRights: builder.query<RoleMenuPermissionsDto, number>({
      query: (roleId) => `${APP_CONFIG.BASE_API_URL}admin/customer-roles/${roleId}/menu-permissions`,
      providesTags: [{ type: 'Role', id: 'CUSTOMER' }],
    }),
  }),
});

export const { useLazyGetRoleMenuPreviewQuery, useGetCustomerRolesQuery, useGetCustomerRoleRightsQuery } = rolesExtraApi;

import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AdminBillingDto } from '@/client-side.Commons/dataLayer/open-api/models/AdminBillingDto';
import type { AdminMonthDto } from '@/client-side.Commons/dataLayer/open-api/models/AdminMonthDto';
import type { AdminOrganizationDto } from '@/client-side.Commons/dataLayer/open-api/models/AdminOrganizationDto';
import type { AdminSellerPlansDto } from '@/client-side.Commons/dataLayer/open-api/models/AdminSellerPlansDto';
import type { AdminUsersDto } from '@/client-side.Commons/dataLayer/open-api/models/AdminUsersDto';

// api-server's AdminDashboardController (/api/admin-dashboard): numbers of the caller's company, one endpoint per part.
const base = APP_CONFIG.BASE_API_URL + 'admin-dashboard';

export type AdminUsers = Required<AdminUsersDto>;
export type AdminBilling = Omit<Required<AdminBillingDto>, 'Sellers' | 'Months'> & { Sellers: Required<AdminSellerPlansDto>[]; Months: Required<AdminMonthDto>[] };
export type AdminOrganization = Required<AdminOrganizationDto>;

export const adminDashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query<AdminUsers, void>({ query: () => ({ url: `${base}/users` }) }),
    getAdminBilling: builder.query<AdminBilling, void>({ query: () => ({ url: `${base}/billing` }) }),
    getAdminOrganization: builder.query<AdminOrganization, void>({ query: () => ({ url: `${base}/organization` }) }),
  }),
});

export const { useGetAdminUsersQuery, useGetAdminBillingQuery, useGetAdminOrganizationQuery } = adminDashboardApi;

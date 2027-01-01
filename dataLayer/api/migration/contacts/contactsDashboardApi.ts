import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { ContactsDashboardAccountsDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactsDashboardAccountsDto';
import type { ContactsDashboardActivitiesDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactsDashboardActivitiesDto';
import type { ContactsDashboardCompaniesDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactsDashboardCompaniesDto';
import type { ContactsDashboardEmployeesDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactsDashboardEmployeesDto';
import type { ContactsDashboardSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/ContactsDashboardSummaryDto';

// api-server's ContactsDashboardController (/api/contacts/dashboard): the figures of the Contacts dashboard, counted on the server.
// Errors are ProblemDetails: 400 bad list or page, 404 a company the caller does not see. Dates are Unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'contacts/dashboard';

// The tags of the activity and contact lists, so an edit there refreshes the dashboard.
const TAGS = [{ type: 'Activities', id: 'ALL' }, { type: 'Contacts', id: 'ALL' }] as const;

export type ContactsDashboardShow = 'logged' | 'upcoming' | 'overdue' | 'all';

export type ContactsDashboardActivityArg = { companyId?: number; typeId?: number; employeeUserId?: number; show: ContactsDashboardShow; page: number };

export const contactsDashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getContactsDashboardSummary: builder.query<ContactsDashboardSummaryDto, void>({
      query: () => `${base}/summary`,
      providesTags: [...TAGS],
    }),

    getContactsDashboardCompanies: builder.query<ContactsDashboardCompaniesDto, void>({
      query: () => `${base}/companies`,
      providesTags: [...TAGS],
    }),

    getContactsDashboardEmployees: builder.query<ContactsDashboardEmployeesDto, void>({
      query: () => `${base}/employees`,
      providesTags: [...TAGS],
    }),

    getContactsDashboardActivities: builder.query<ContactsDashboardActivitiesDto, ContactsDashboardActivityArg>({
      query: (params) => ({ url: `${base}/activities`, params }),
      providesTags: [...TAGS],
    }),

    getContactsDashboardAccounts: builder.query<ContactsDashboardAccountsDto, { active: boolean; page: number }>({
      query: (params) => ({ url: `${base}/accounts`, params }),
      providesTags: [...TAGS],
    }),
  }),
});

export const {
  useGetContactsDashboardSummaryQuery,
  useGetContactsDashboardCompaniesQuery,
  useGetContactsDashboardEmployeesQuery,
  useGetContactsDashboardActivitiesQuery,
  useGetContactsDashboardAccountsQuery,
} = contactsDashboardApi;

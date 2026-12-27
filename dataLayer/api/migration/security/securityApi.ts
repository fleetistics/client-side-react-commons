import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SecurityOverviewDto } from '@/client-side.Commons/dataLayer/open-api/models/SecurityOverviewDto';
import type { SecurityPeoplePageDto } from '@/client-side.Commons/dataLayer/open-api/models/SecurityPeoplePageDto';
import type { SecurityPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/SecurityPersonDto';

// api-server's SecurityController (/api/security): the sign-in protection of the caller's company, read only. Any member may call.
// 401 is handled by the shared API layer. The events of the page come from auditLogsApi.
const base = APP_CONFIG.BASE_API_URL + 'security';

export type { SecurityOverviewDto, SecurityPeoplePageDto, SecurityPersonDto };

export const securityApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSecurityOverview: builder.query<SecurityOverviewDto, void>({
      query: () => ({ url: `${base}/overview` }),
    }),
    // 20 a page; Total matches the search, All ignores it.
    getPeopleWithoutTwoFactor: builder.query<SecurityPeoplePageDto, { search?: string; page: number }>({
      query: (params) => ({ url: `${base}/without-two-factor`, params }),
    }),
  }),
});

export const { useGetSecurityOverviewQuery, useGetPeopleWithoutTwoFactorQuery } = securityApi;

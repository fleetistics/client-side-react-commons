import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AccountSessionDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountSessionDto';
import type { AccountSessionPageDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountSessionPageDto';
import type { SignOutOthersResultDto } from '@/client-side.Commons/dataLayer/open-api/models/SignOutOthersResultDto';

// api-server's AccountAccessController (/api/account-access): the active sessions of the caller's company. Any member may call.
// Errors are ProblemDetails (code in brackets): 404 SessionNotFound; 409 CurrentSession, DeviceSession. 401 is handled by the shared API layer.
// SignedInDate and LastUsedDate are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'account-access/sessions';

export type { AccountSessionDto, AccountSessionPageDto, SignOutOthersResultDto };

const TAG = 'AccountAccess' as const;
const once = { retryCondition: () => false };

export const accountAccessApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 20 a page; Total matches the search, All ignores it.
    getAccountSessions: builder.query<AccountSessionPageDto, { search?: string; page: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: [TAG],
    }),
    signOutAccountSession: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}/sign-out`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: [TAG, 'AuditLogs'],
    }),
    // Ends the sessions one after another, which can take longer than the default timeout.
    signOutOtherAccountSessions: builder.mutation<SignOutOthersResultDto, void>({
      query: () => ({ url: `${base}/sign-out-others`, method: 'POST', timeout: 2 * 60 * 1000 }),
      extraOptions: once,
      invalidatesTags: [TAG, 'AuditLogs'],
    }),
  }),
});

export const { useGetAccountSessionsQuery, useSignOutAccountSessionMutation, useSignOutOtherAccountSessionsMutation } = accountAccessApi;

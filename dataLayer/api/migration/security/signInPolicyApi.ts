import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MfaConfirmRequest, MfaProfileStartResponse } from '@/client-side.Commons/dataLayer/model/mfa/mfa';
import type { SignInPeoplePageDto } from '@/client-side.Commons/dataLayer/open-api/models/SignInPeoplePageDto';
import type { SignInPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/SignInPersonDto';
import type { SignInPolicyDto } from '@/client-side.Commons/dataLayer/open-api/models/SignInPolicyDto';
import type { SignInPolicySaveDto } from '@/client-side.Commons/dataLayer/open-api/models/SignInPolicySaveDto';

export type { SignInPeoplePageDto, SignInPersonDto, SignInPolicyDto, SignInPolicySaveDto };

// api-server's SignInPolicyController (/api/security/settings): the sign-in rules of the caller's company. Any member may call.
// Errors: 400 ValidationFailed (errors.<field>; TwoFactorRequired says why it cannot be switched on), 409 SignInPolicyChanged.
const base = APP_CONFIG.BASE_API_URL + 'security/settings';
// MyMfaController: the code that confirms the caller's own address. Start: 409 mfa_email_already_verified, 429 mfa_send_limited,
// 503 mfa_send_failed. Confirm: 401 mfa_invalid, 429 mfa_too_many_attempts.
const email = APP_CONFIG.BASE_API_URL + 'users/me/mfa/email';
const once = { retryCondition: () => false };

export const signInPolicyApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSignInPolicy: builder.query<SignInPolicyDto, void>({
      query: () => ({ url: base }),
      providesTags: ['SignInPolicy'],
    }),
    saveSignInPolicy: builder.mutation<SignInPolicyDto, SignInPolicySaveDto>({
      query: (body) => ({ url: base, method: 'PUT', body }),
      extraOptions: once,
      // Also after an error: the request may still have been saved.
      invalidatesTags: ['SignInPolicy', 'AuditLogs'],
    }),
    // 20 a page; Total matches the search, All ignores it.
    getSignInPeople: builder.query<SignInPeoplePageDto, { search?: string; page: number }>({
      query: (params) => ({ url: `${base}/people`, params }),
      providesTags: ['SignInPolicy'],
    }),
    startConfirmEmail: builder.mutation<MfaProfileStartResponse, void>({
      query: () => ({ url: `${email}/start`, method: 'POST' }),
      extraOptions: once,
    }),
    // 204.
    confirmEmail: builder.mutation<void, MfaConfirmRequest>({
      query: (body) => ({ url: `${email}/confirm`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['SignInPolicy', { type: 'Mfa', id: 'STATUS' }],
    }),
  }),
});

export const {
  useGetSignInPolicyQuery,
  useSaveSignInPolicyMutation,
  useGetSignInPeopleQuery,
  useStartConfirmEmailMutation,
  useConfirmEmailMutation,
} = signInPolicyApi;

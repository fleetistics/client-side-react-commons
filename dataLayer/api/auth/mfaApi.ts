import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type {
  MfaConfirmRequest,
  MfaProfileStartResponse,
  MfaProfileStatus,
  TrustedDevice,
} from '@/client-side.Commons/dataLayer/model/mfa/mfa';

/**
 * The signed-in user's own e-mail MFA settings and trusted browsers.
 * Server: MyMfaController, routes under /api/users/me. The sign-in steps (verify, resend) are in userSessionApi.ts.
 *
 * Errors the pages branch on:
 *   enable/disable start:   409 mfa_email_not_verified (the address is not verified yet), 409 mfa_already_enabled,
 *                           409 mfa_already_disabled, 429 mfa_send_limited (too many e-mails), 503 mfa_send_failed
 *   enable/disable confirm: 401 mfa_invalid (wrong, expired or used code), 429 mfa_too_many_attempts
 *   trusted devices:        404 TrustedDeviceNotFound (another user's device, or already gone)
 *
 * A repeated start (apiSlice retries network errors and 5xx) sends one more code and closes the first challenge; the
 * answer to the repeat is the one to use. A repeated confirm after a lost answer answers 401 mfa_invalid: the next
 * status reload shows the real state. A repeated DELETE answers 404, which the page treats as "already gone".
 */
const BASE_ME_URL = APP_CONFIG.BASE_API_URL + 'users/me';

export const mfaApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200 status.
    getMyMfa: builder.query<MfaProfileStatus, void>({
      query: () => BASE_ME_URL + '/mfa',
      providesTags: [{ type: 'Mfa', id: 'STATUS' }],
    }),
    // 200 challenge to confirm with the code that was e-mailed.
    startEnableMfa: builder.mutation<MfaProfileStartResponse, void>({
      query: () => ({ url: BASE_ME_URL + '/mfa/enable/start', method: 'POST' }),
    }),
    startDisableMfa: builder.mutation<MfaProfileStartResponse, void>({
      query: () => ({ url: BASE_ME_URL + '/mfa/disable/start', method: 'POST' }),
    }),
    // 204. Turning MFA on also ends the user's other sessions and forgets their trusted browsers.
    confirmEnableMfa: builder.mutation<void, MfaConfirmRequest>({
      query: (body) => ({ url: BASE_ME_URL + '/mfa/enable/confirm', method: 'POST', body }),
      invalidatesTags: [{ type: 'Mfa', id: 'STATUS' }, { type: 'Mfa', id: 'DEVICES' }, { type: 'User', id: 'ME' }],
    }),
    // 204.
    confirmDisableMfa: builder.mutation<void, MfaConfirmRequest>({
      query: (body) => ({ url: BASE_ME_URL + '/mfa/disable/confirm', method: 'POST', body }),
      invalidatesTags: [{ type: 'Mfa', id: 'STATUS' }, { type: 'Mfa', id: 'DEVICES' }, { type: 'User', id: 'ME' }],
    }),
    // 200 list, the browser making the request marked IsCurrent.
    getTrustedDevices: builder.query<TrustedDevice[], void>({
      query: () => ({ url: BASE_ME_URL + '/trusted-devices', credentials: 'include' }),
      providesTags: [{ type: 'Mfa', id: 'DEVICES' }],
    }),
    // 204.
    revokeTrustedDevice: builder.mutation<void, number>({
      query: (deviceId) => ({ url: BASE_ME_URL + `/trusted-devices/${deviceId}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'Mfa', id: 'DEVICES' }],
    }),
    // 204: every trusted browser of the user, this one included.
    forgetTrustedDevices: builder.mutation<void, void>({
      query: () => ({ url: BASE_ME_URL + '/trusted-devices', method: 'DELETE' }),
      invalidatesTags: [{ type: 'Mfa', id: 'DEVICES' }],
    }),
  }),
});

export const {
  useGetMyMfaQuery,
  useStartEnableMfaMutation,
  useStartDisableMfaMutation,
  useConfirmEnableMfaMutation,
  useConfirmDisableMfaMutation,
  useGetTrustedDevicesQuery,
  useRevokeTrustedDeviceMutation,
  useForgetTrustedDevicesMutation,
} = mfaApi;

import type { QueryReturnValue } from '@reduxjs/toolkit/query';
import type { FetchBaseQueryError, FetchBaseQueryMeta } from '@reduxjs/toolkit/query/react';
import {
  apiSlice,
  AuthToken,
  getRefreshBaseQuery,
  notifyAuthLost,
  setSessionRefresher,
  type RefreshApi,
} from '@/client-side.Commons/dataLayer/core/apiSlice';
import { clearOutbox } from '@/client-side.Commons/dataLayer/outbox/outbox';
import { ClientSideInfoProvider } from './ClientSideInfoProvider';

import { USER_SESSION_CONSTS } from '@/client-side.Impl/config/userSession-consts';
import type { CheckSessionRequestData, CheckSessionResponseData, LoginRequestData, LoginResponseData, RefreshKeyRequestData, RefreshKeyResponseData, UserSessionInfoDto } from '@/client-side.Commons/dataLayer/open-api';
import type { Concrete } from '@/client-side.Commons/dataLayer/core/apiTypes';
import { UserSessionContext } from './userSessionContext';
import type { SessionKeyStorage } from './sessionKeyStore';
import { LocationTokenContext } from './location-token-context';
import { createPkcePair, forgetChallengeSecret, getChallengeSecret, rememberChallengeSecret } from './mfaClientSecret';
import { isMfaChallenge, type MfaChallengeResponse, type MfaResendRequest, type MfaResendResponse, type MfaVerifyRequest } from '@/client-side.Commons/dataLayer/model/mfa/mfa';

/** What a sign-in answers: the session, or (user has e-mail MFA on) a challenge that needs a code via verifyMfa. */
export type LoginResult = LoginResponseData | MfaChallengeResponse;

var mSessionKeyStore: SessionKeyStorage|null = null;

/** Apps register their platform-specific key store once at startup, before the first session check. */
export const SetSessionKeyStore = (store: SessionKeyStorage | null): void => {
  mSessionKeyStore = store;
};

/**
 * The next person on this browser must not inherit the last one's local and session settings: cleared on login and on logout.
 * Imported lazily like the store in checkSessionAsync (appSettingsApi imports the store). A storage failure must not block signing in or out.
 */
const clearSettings = async (): Promise<void> => {
  try {
    const { clearBrowserSettingsAsync } = await import('@/client-side.Commons/dataLayer/api/appSettingsApi');
    await clearBrowserSettingsAsync();
  } catch (error) {
    console.warn('[userSessionApi] clearing the saved settings failed', error);
  }
};

/** What checkSession returns: the server's user session info, with the user id guaranteed present. */
export type CheckedUserSessionInfo = UserSessionInfoDto & Concrete<UserSessionInfoDto, 'UserId'>;

/**
 * Minimal BaseQueryApi stand-in for callers outside RTK Query (e.g. the native media
 * upload path) that still need to drive refreshAccessToken()'s single-flight latch.
 * Sharing that latch matters: it's what stops a query and an upload racing to refresh
 * at the same moment from each invalidating the other's refresh cookie.
 */
export const createStandaloneRefreshApi = (endpoint: string): RefreshApi => ({
  signal: new AbortController().signal,
  abort: () => {},
  dispatch: (() => {}) as RefreshApi['dispatch'],
  getState: () => undefined,
  extra: undefined,
  endpoint,
  type: 'mutation',
});

const doRefresh = async (api: RefreshApi, extraOptions: {}): Promise<boolean> => {

  // Own base query: its fetch can be swapped for one that completes while the app is backgrounded.
  const result = await getRefreshBaseQuery()(
    {
      url: USER_SESSION_CONSTS.REFRESH_TOKEN_URL,
      method: 'POST',
      body:
        mSessionKeyStore != null
          ? ({
              SessionSign: mSessionKeyStore?.SessionSign,
              RotationCounter: mSessionKeyStore?.RotationCounter,
              SessionKey: mSessionKeyStore?.SessionKey,
            } as RefreshKeyRequestData)
          : undefined,
      credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
    },
    api,
    extraOptions
  );

  if (!result.data || !(result.data as RefreshKeyResponseData).AccessToken) {
    AuthToken.clear();
    return false;
  }
  
  const response = result.data as RefreshKeyResponseData;
  AuthToken.set(response.AccessToken);
  
  if (mSessionKeyStore != null) {
    if (response.SessionSign && response.RotationCounter != undefined) await mSessionKeyStore.WriteRotation( response.SessionSign,response.RotationCounter );
    else await mSessionKeyStore.Clear();
  }
  return true;
};

/**
 * Single-flight latch. Without it, N queries in flight when the token expires would
 * each fire their own refresh — the server invalidates the old refresh cookie on the
 * first one, so the rest fail and log the user out spuriously.
 */
let refreshInFlight: Promise<boolean> | null = null;

export const refreshAccessToken = (api: RefreshApi, extraOptions: {}): Promise<boolean> => {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh(api, extraOptions);
    // Release the latch once settled so a later expiry can refresh again.
    void refreshInFlight.finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
};

// apiSlice's reauth wrapper calls this on a 401 (it cannot import this file: cycle).
setSessionRefresher(refreshAccessToken);

/**
 * Session endpoints on the same RTK Query slice as the rest of the app: one data
 * layer, one error model, and every request gets the shared base-query behavior
 * (bearer header, traceparent, retry policy). apiSlice special-cases these URIs so
 * their 401s read as "not signed in" instead of triggering a token refresh.
 */
export const userSessionApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    checkSession: builder.query<CheckedUserSessionInfo, void>({
      // Async because the body needs device/app details gathered at request time;
      // `query` must return synchronously, so this goes through `queryFn` instead,
      // delegating to the shared `baseQuery` for auth/retry/traceparent handling.
      queryFn: async (_arg, _api, _extraOptions, baseQuery) => {
        // The stored session could not be read (e.g. the biometric unlock was cancelled or failed).
        // Answer like the server would for "not signed in": the provider turns a 401 into the
        // sign-in screen, and the next check retries the load.
        if (mSessionKeyStore != null && !(await mSessionKeyStore.CheckSessionDataLoaded())) {
          return { error: { status: 401, data: { message: 'Stored session is not available' } } };
        }
        await ClientSideInfoProvider.CheckInfoCollected ();
        const body = { ClientSideInfo: ClientSideInfoProvider.Info } as CheckSessionRequestData;
        if (mSessionKeyStore != null) {
          body.SessionSign = mSessionKeyStore?.SessionSign;
          body.RotationCounter = mSessionKeyStore?.RotationCounter;
          body.SessionKey = mSessionKeyStore?.SessionKey;
        }
          
        const result = await baseQuery({
          url: USER_SESSION_CONSTS.CHECK_SESSION_URL,
          method: 'POST',
          body,
          credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
        });
        if (result.error) {
          // The server rejected the stored session: drop it so the next check doesn't resend it.
          if (result.error.status === 401 && mSessionKeyStore != null) {
            try {
              await mSessionKeyStore.Clear();
            } catch (error) {
              console.warn('[userSessionApi] clearing the session key after 401 failed', error);
            }
          }
          return { error: result.error, meta: result.meta };
        }
        const response = result.data as CheckSessionResponseData;
        console.log(`Check session response:`, response);

        AuthToken.set(response.AccessToken);
        if (response.AppLocationTokenInfo) LocationTokenContext.AssignFirstAppLocationToken(response.AppLocationTokenInfo);
        if (mSessionKeyStore != null) {
          if (response.SessionSign && response.RotationCounter != undefined) await mSessionKeyStore.WriteRotation( response.SessionSign,response.RotationCounter );
          else await mSessionKeyStore.Clear();
        }
        const userSessionInfo = response.UserSessionInfo;
        if (userSessionInfo?.UserId == null) {
          return {
            error: { status: 'CUSTOM_ERROR', error: 'check-session response has no UserSessionInfo' },
            meta: result.meta,
          };
        }
        // Assigned here, before the result reaches the provider, so it is in place when the
        // children first render and on every refetch.
        UserSessionContext.AssignUserSessionInfo(userSessionInfo);
        //UserSessionContext.AssignUserId(userSessionInfo.UserId);
        return { data: userSessionInfo as CheckedUserSessionInfo, meta: result.meta };
      },
    }),

    // Callers pass only the credentials; the client info is gathered here at request time.
    // Answers 202 with a challenge instead of a session when the user has e-mail MFA on and this browser is not trusted:
    // check the result with isMfaChallenge and continue with verifyMfa. The browser's trusted-device cookie (mf_td)
    // travels with the request (credentials: include), so a trusted browser gets its session straight away.
    // A repeated request (apiSlice retries network errors and 5xx) just creates a newer challenge: the older one is closed.
    login: builder.mutation<LoginResult, Omit<LoginRequestData, 'ClientSideInfo'>>({
      queryFn: async (credentials, _api, _extraOptions, baseQuery) => {
        await ClientSideInfoProvider.CheckInfoCollected();
        const pkce = await createPkcePair();
        const body: LoginRequestData & { PkceChallenge?: string } = {
          ...credentials,
          ClientSideInfo: ClientSideInfoProvider.Info,
          ...(pkce ? { PkceChallenge: pkce.challenge } : {}),
        };
        const result = await baseQuery({
          url: USER_SESSION_CONSTS.LOGIN_URL,
          method: 'POST',
          body,
          credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
        });
        if (!result.error) {
          if (isMfaChallenge(result.data)) {
            // Not signed in yet: the secret waits here for verify and resend, and nothing of the last user is cleared.
            if (pkce) rememberChallengeSecret(result.data.ChallengeId, pkce.secret);
          } else {
            // Signed in: whatever the last user left in this browser's local / session settings must not reach this one.
            await clearSettings();
          }
        }
        return result as QueryReturnValue<LoginResult, FetchBaseQueryError, FetchBaseQueryMeta>;
      },
    }),

    // Second step of a sign-in that needed a code. Answers like a normal sign-in (the session cookie is set, and the
    // trusted-device cookie when RememberDevice is true), so the caller then re-runs the session check.
    // Errors (see MfaAuthController): 400 mfa_pkce_required, 401 mfa_invalid (wrong, expired or used code: the same
    // answer for all), 409 gps_device_belongs_to_another_user, 429 mfa_too_many_attempts.
    // A repeated request after a lost answer finds the code used and answers 401 mfa_invalid: the user signs in again.
    verifyMfa: builder.mutation<LoginResponseData, MfaVerifyRequest>({
      queryFn: async (request, _api, _extraOptions, baseQuery) => {
        const secret = getChallengeSecret(request.ChallengeId);
        if (!secret) {
          return { error: { status: 'CUSTOM_ERROR', error: 'This sign-in was interrupted. Please sign in again.' } };
        }
        const result = await baseQuery({
          url: USER_SESSION_CONSTS.MFA_VERIFY_URL,
          method: 'POST',
          body: { ...request, Secret: secret },
          credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
        });
        if (!result.error) {
          forgetChallengeSecret(request.ChallengeId);
          await clearSettings();
        }
        return result as QueryReturnValue<LoginResponseData, FetchBaseQueryError, FetchBaseQueryMeta>;
      },
    }),

    // Sends a new code for the open challenge. Errors: 401 mfa_invalid (challenge closed or expired), 429
    // mfa_resend_cooldown / mfa_send_limited, 503 mfa_send_failed. A repeated request answers 429 mfa_resend_cooldown.
    resendMfa: builder.mutation<MfaResendResponse, MfaResendRequest>({
      queryFn: async (request, _api, _extraOptions, baseQuery) => {
        const secret = getChallengeSecret(request.ChallengeId);
        if (!secret) {
          return { error: { status: 'CUSTOM_ERROR', error: 'This sign-in was interrupted. Please sign in again.' } };
        }
        const result = await baseQuery({
          url: USER_SESSION_CONSTS.MFA_RESEND_URL,
          method: 'POST',
          body: { ...request, Secret: secret },
          credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
        });
        return result as QueryReturnValue<MfaResendResponse, FetchBaseQueryError, FetchBaseQueryMeta>;
      },
    }),

    logout: builder.mutation<void, void>({
      query: () => ({
        url: USER_SESSION_CONSTS.LOGOUT_URL,
        method: 'POST',
        credentials: USER_SESSION_CONSTS.SESSION_CREDENTIALS_MODE,
      }),
      // The user is signed out locally whether or not the server call succeeded (e.g. offline,
      // or the session had already expired): drop the saved offline queue and the token, then
      // notify auth-lost, which re-runs the session check and swaps in the login UI.
      onQueryStarted: async (_arg, { queryFulfilled }) => {
        try {
          await queryFulfilled;
        } catch (error) {
          console.warn('[userSessionApi] logout request failed; signing out locally anyway', error);
        }
        if (mSessionKeyStore != null) {
          try {
            await mSessionKeyStore.Clear();
          } catch (error) {
            console.warn('[userSessionApi] clearing the session key failed; signing out locally anyway', error);
          }
        }
        await clearOutbox();
        await clearSettings();
        notifyAuthLost();
      },
    }),
  }),
});

export const { useCheckSessionQuery, useLoginMutation, useVerifyMfaMutation, useResendMfaMutation, useLogoutMutation } = userSessionApi;

/**
 * Calls checkSession on demand (e.g. from an onClick/onSubmit handler) and waits for it.
 * Resolves true when the session is valid, false on a 401 (after notifying auth-lost),
 * and throws for any other error.
 */
export const checkSessionAsync = async (): Promise<boolean> => {
  // Imported lazily: store.ts imports apiSlice, so a top-level import here could form a cycle.
  const { store } = await import('@/client-side.Commons/dataLayer/core/store');
  const request = store.dispatch(userSessionApi.endpoints.checkSession.initiate(undefined, { forceRefetch: true }));
  try {
    const result = await request;
    if (result.error) {
      const status = (result.error as { status?: unknown }).status;
      if (status === 401) {
        notifyAuthLost();
        return false;
      }
      throw result.error;
    }
    return true;
  } finally {
    // One-shot call: release the cache subscription.
    request.unsubscribe();
  }
};

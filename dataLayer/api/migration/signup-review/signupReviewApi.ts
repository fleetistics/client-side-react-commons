import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SignupDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/SignupDetailDto';
import type { SignupEventDto } from '@/client-side.Commons/dataLayer/open-api/models/SignupEventDto';
import type { SignupListDto } from '@/client-side.Commons/dataLayer/open-api/models/SignupListDto';
import type { SignupRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SignupRowDto';
import type { SignupSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/SignupSettingsDto';

// api-server's SignupReviewController (/api/signup-review), for the operator's staff only. Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>);
// 401 SessionEnded; 403 NotSiteOwner; 404 SignupNotFound; 409 OwnAccount, OperatorUser, StatusChanged, UserNameTaken. Times are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'signup-review';

type Optional<T, K extends keyof T> = Required<Omit<T, K>> & Pick<T, K>;
export type SignupRow = Optional<SignupRowDto, 'EmailDomain' | 'Phone' | 'FirstSignIn'>;
export type SignupList = Omit<Optional<SignupListDto, 'StartDate'>, 'Items'> & { Items: SignupRow[] };
export type SignupEvent = Optional<SignupEventDto, 'Text'>;
export type SignupDetail = Omit<Optional<SignupDetailDto, 'Email' | 'Reason' | 'DecidedByName' | 'DecidedAt'>, 'Entry' | 'History'> & { Entry: SignupRow; History: SignupEvent[] };
export type SignupSettings = Optional<SignupSettingsDto, 'StartDate'>;

export type SignupListArgs = { status: string; search: string; page: number };

const LIST_TAG = 'SignupReview' as const;
const once = { retryCondition: () => false };

export const signupReviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSignups: builder.query<SignupList, SignupListArgs>({
      query: ({ status, search, page }) => ({ url: base, params: { status, page, ...(search ? { search } : {}) } }),
      extraOptions: once,
      providesTags: [LIST_TAG],
    }),
    getSignup: builder.query<SignupDetail, number>({
      query: (userId) => ({ url: `${base}/${userId}` }),
      extraOptions: once,
      providesTags: [LIST_TAG],
    }),
    // Every answer refreshes the list and the detail, a 409 too: the entry moved on.
    approveSignup: builder.mutation<SignupDetail, number | { userId: number; allowPurchaseOrders: boolean }>({
      query: (arg) => typeof arg === 'number' ? { url: `${base}/${arg}/approve`, method: 'POST' }
        : { url: `${base}/${arg.userId}/approve`, method: 'POST', params: { allowPurchaseOrders: arg.allowPurchaseOrders } },
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    blockSignup: builder.mutation<SignupDetail, { userId: number; reason: string }>({
      query: ({ userId, reason }) => ({ url: `${base}/${userId}/block`, method: 'POST', body: { Reason: reason } }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    endSignupSessions: builder.mutation<SignupDetail, number>({
      query: (userId) => ({ url: `${base}/${userId}/end-sessions`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    unblockSignup: builder.mutation<SignupDetail, number>({
      query: (userId) => ({ url: `${base}/${userId}/unblock`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    addSignupNote: builder.mutation<SignupDetail, { userId: number; text: string }>({
      query: ({ userId, text }) => ({ url: `${base}/${userId}/notes`, method: 'POST', body: { Text: text } }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    getSignupSettings: builder.query<SignupSettings, void>({
      query: () => ({ url: `${base}/settings` }),
      extraOptions: once,
      providesTags: [LIST_TAG],
    }),
    addCompetitorDomain: builder.mutation<SignupSettings, string>({
      query: (domain) => ({ url: `${base}/settings/domains`, method: 'POST', body: { Domain: domain } }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
    removeCompetitorDomain: builder.mutation<SignupSettings, string>({
      query: (domain) => ({ url: `${base}/settings/domains`, method: 'DELETE', params: { domain } }),
      extraOptions: once,
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const {
  useGetSignupsQuery, useGetSignupQuery, useApproveSignupMutation, useBlockSignupMutation, useEndSignupSessionsMutation, useUnblockSignupMutation, useAddSignupNoteMutation,
  useGetSignupSettingsQuery, useAddCompetitorDomainMutation, useRemoveCompetitorDomainMutation,
} = signupReviewApi;

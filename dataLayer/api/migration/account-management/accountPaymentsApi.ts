import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FeeStartDto } from '@/client-side.Commons/dataLayer/open-api/models/FeeStartDto';
import type { FeeStartPreviewDto } from '@/client-side.Commons/dataLayer/open-api/models/FeeStartPreviewDto';
import type { MyPaymentSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/MyPaymentSettingsDto';
import type { PaymentLogDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentLogDto';
import type { PaymentSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentSettingsDto';
import type { PaymentSettingsPutDto } from '@/client-side.Commons/dataLayer/open-api/models/PaymentSettingsPutDto';

// api-server's AccountPaymentsController: purchase orders, the application access fee and reactivation of an account (the operator only), and what a customer reads about itself.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.FeeRate, FeeStartMonth, Month); 403 NotSiteOwner; 404 AccountNotFound; 409 AccountChanged,
// FeeStartCountChanged (errors.Count holds the new number), AccountStatus. Months are plain dates (yyyy-MM-01).
const base = APP_CONFIG.BASE_API_URL + 'company-accounts';

const LIST_TAG = { type: 'CompanyAccounts', id: 'LIST' } as const;
const FEE_TAG = { type: 'CompanyAccounts', id: 'FEE-START' } as const;
const payTag = (companyId: number) => ({ type: 'CompanyAccounts', id: `PAY-${companyId}` }) as const;
const once = { retryCondition: () => false };

export type { FeeStartDto, FeeStartPreviewDto, MyPaymentSettingsDto, PaymentLogDto, PaymentSettingsDto, PaymentSettingsPutDto };

export const accountPaymentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPaymentSettings: builder.query<PaymentSettingsDto, number>({
      query: (companyId) => ({ url: `${base}/${companyId}/payment-settings` }),
      providesTags: (_result, _error, companyId) => [payTag(companyId)],
    }),
    updatePaymentSettings: builder.mutation<PaymentSettingsDto, { companyId: number; body: PaymentSettingsPutDto }>({
      query: ({ companyId, body }) => ({ url: `${base}/${companyId}/payment-settings`, method: 'PUT', body }),
      extraOptions: once,
      invalidatesTags: (_result, _error, { companyId }) => [LIST_TAG, FEE_TAG, payTag(companyId)],
    }),
    getFeeStart: builder.query<FeeStartPreviewDto, void>({
      query: () => ({ url: `${base}/fee-start` }),
      providesTags: [FEE_TAG],
    }),
    startFee: builder.mutation<FeeStartPreviewDto, FeeStartDto>({
      query: (body) => ({ url: `${base}/fee-start`, method: 'POST', body }),
      extraOptions: once,
      invalidatesTags: ['CompanyAccounts'],
    }),
    reactivateAccount: builder.mutation<PaymentSettingsDto, number>({
      query: (companyId) => ({ url: `${base}/${companyId}/reactivate`, method: 'POST' }),
      extraOptions: once,
      invalidatesTags: (_result, _error, companyId) => [LIST_TAG, payTag(companyId)],
    }),
    getMyPaymentSettings: builder.query<MyPaymentSettingsDto, void>({
      query: () => ({ url: APP_CONFIG.BASE_API_URL + 'companies/current/payment-settings' }),
      providesTags: ['CompanyAccounts'],
    }),
  }),
});

export const {
  useGetPaymentSettingsQuery, useUpdatePaymentSettingsMutation, useGetFeeStartQuery, useStartFeeMutation, useReactivateAccountMutation, useGetMyPaymentSettingsQuery,
} = accountPaymentsApi;

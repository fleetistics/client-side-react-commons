import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { AccountCreditCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountCreditCreateDto';
import type { AccountCreditDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountCreditDto';
import type { AccountCreditVoidDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountCreditVoidDto';
import type { CreditAccountListDto } from '@/client-side.Commons/dataLayer/open-api/models/CreditAccountListDto';
import type { PromotionActiveDto } from '@/client-side.Commons/dataLayer/open-api/models/PromotionActiveDto';
import type { PromotionCodeDto } from '@/client-side.Commons/dataLayer/open-api/models/PromotionCodeDto';
import type { PromotionCodeListDto } from '@/client-side.Commons/dataLayer/open-api/models/PromotionCodeListDto';
import type { PromotionCodeWriteDto } from '@/client-side.Commons/dataLayer/open-api/models/PromotionCodeWriteDto';

// api-server's DiscountsController (/api/billing/discounts): the company's promotion codes and account credits. Errors are ProblemDetails (code in brackets):
// 400 ValidationFailed (errors.<Field>); 404 CodeNotFound, CreditNotFound; 409 CodeChanged, CodeTaken (errors.Code), CodeLocked, CreditChanged, CreditInUse.
// StartDate, EndDate and Today are plain dates (yyyy-MM-dd); the dates of credits are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'billing/discounts';

export type { AccountCreditCreateDto, AccountCreditDto, AccountCreditVoidDto, CreditAccountListDto, PromotionActiveDto, PromotionCodeDto, PromotionCodeListDto, PromotionCodeWriteDto };

export const discountsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // The section names come with the codes, so a change of the catalog (the Products list tag) refreshes them too.
    getPromotionCodes: builder.query<PromotionCodeListDto, void>({
      query: () => ({ url: `${base}/codes` }),
      providesTags: ['BillingDiscounts', { type: 'Products', id: 'LIST' }],
    }),
    getAccountCredits: builder.query<AccountCreditDto[], void>({
      query: () => ({ url: `${base}/credits` }),
      providesTags: ['BillingDiscounts'],
    }),
    getCreditAccounts: builder.query<CreditAccountListDto, string>({
      query: (search) => ({ url: `${base}/accounts`, params: search ? { search } : {} }),
    }),
    // The creates are [Idempotent]: the same key is sent again while the answer is unknown. Every write also invalidates on an error, so 404 and 409 reload the lists.
    createPromotionCode: builder.mutation<PromotionCodeDto, { body: PromotionCodeWriteDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/codes`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingDiscounts'],
    }),
    updatePromotionCode: builder.mutation<PromotionCodeDto, { id: number; body: PromotionCodeWriteDto }>({
      query: ({ id, body }) => ({ url: `${base}/codes/${id}`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingDiscounts'],
    }),
    setPromotionCodeActive: builder.mutation<PromotionCodeDto, { id: number; body: PromotionActiveDto }>({
      query: ({ id, body }) => ({ url: `${base}/codes/${id}/active`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingDiscounts'],
    }),
    createAccountCredit: builder.mutation<AccountCreditDto, { body: AccountCreditCreateDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/credits`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingDiscounts'],
    }),
    voidAccountCredit: builder.mutation<AccountCreditDto, { id: number; body: AccountCreditVoidDto }>({
      query: ({ id, body }) => ({ url: `${base}/credits/${id}/void`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingDiscounts'],
    }),
  }),
});

export const {
  useGetPromotionCodesQuery, useGetAccountCreditsQuery, useGetCreditAccountsQuery, useCreatePromotionCodeMutation, useUpdatePromotionCodeMutation, useSetPromotionCodeActiveMutation,
  useCreateAccountCreditMutation, useVoidAccountCreditMutation,
} = discountsApi;

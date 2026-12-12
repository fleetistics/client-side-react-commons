import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CompanyAccountAddDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountAddDto';
import type { CompanyAccountAddedDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountAddedDto';
import type { CompanyAccountCandidateDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountCandidateDto';
import type { CompanyAccountCandidateListDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountCandidateListDto';
import type { CompanyAccountCountsDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountCountsDto';
import type { CompanyAccountDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountDto';
import type { CompanyAccountListDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyAccountListDto';
import type { AccountBillingSettingsDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountBillingSettingsDto';
import type { AccountBillingSettingsPutDto } from '@/client-side.Commons/dataLayer/open-api/models/AccountBillingSettingsPutDto';
import type { OrderLookupItemDto } from '@/client-side.Commons/dataLayer/open-api/models/OrderLookupItemDto';

// api-server's CompanyAccountsController (/api/company-accounts): the operator company's book of customer accounts. Only a caller whose company is the operator (SiteOwner) may call,
// reads and writes alike. Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.Search, Status, Page, PageSize, Limit, CompanyId), AccountCompanyNotFound (errors.CompanyId), NotAnAccountCompany (errors.CompanyId);
//   403 NotSiteOwner; 409 AccountAlreadyExists.
// Billing settings (/{companyId}/billing-settings, GET and PUT): 400 ValidationFailed (errors.DiscountPercent, PaymentTermId, Version); 403 NotSiteOwner; 404 AccountNotFound (the company is not in
// the caller's book); 409 AccountChanged (the Version is stale: reopen the dialog).
// 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'company-accounts';

const LIST_TAG = { type: 'CompanyAccounts', id: 'LIST' } as const;
const PICKER_TAG = { type: 'CompanyAccounts', id: 'PICKER' } as const;
const billingTag = (companyId: number) => ({ type: 'CompanyAccounts', id: `BILLING-${companyId}` }) as const;

export type {
  CompanyAccountDto,
  CompanyAccountListDto,
  CompanyAccountCountsDto,
  CompanyAccountCandidateDto,
  CompanyAccountCandidateListDto,
  CompanyAccountAddDto,
  CompanyAccountAddedDto,
  AccountBillingSettingsDto,
  AccountBillingSettingsPutDto,
  OrderLookupItemDto,
};

/** The status filter values the server accepts (`all` is sent as no parameter). */
export type AccountStatusFilter = 'all' | 'active' | 'at-risk' | 'suspended';

export type GetCompanyAccountsArg = { search?: string; status?: AccountStatusFilter; page: number; pageSize: number };
export type FindAccountCandidatesArg = { search?: string; limit: number };

export const companyAccountsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page of the book (name order) with the counts of the whole book. Counts and TotalMatching come in the same answer.
    getCompanyAccounts: builder.query<CompanyAccountListDto, GetCompanyAccountsArg>({
      query: ({ search, status, page, pageSize }) => {
        const params: Record<string, string | number> = { page, pageSize };
        const text = search?.trim();
        if (text) params.search = text;
        if (status && status !== 'all') params.status = status;
        return { url: base, params };
      },
      providesTags: [LIST_TAG],
    }),
    // 200: companies that can still be added (kind Account, not in the book), at most `limit`; HasMore says there are more.
    findAccountCandidates: builder.query<CompanyAccountCandidateListDto, FindAccountCandidatesArg>({
      query: ({ search, limit }) => {
        const params: Record<string, string | number> = { limit };
        const text = search?.trim();
        if (text) params.search = text;
        return { url: `${base}/candidates`, params };
      },
      providesTags: [PICKER_TAG],
    }),
    // 201: the account row and whether the Contacts link was made. Not idempotent: a repeat after a lost answer gets 409 AccountAlreadyExists, and the list refresh shows the row.
    // Invalidates also on an error: a 409 means the row exists, a 400 means the picker row is stale.
    addCompanyAccount: builder.mutation<CompanyAccountAddedDto, CompanyAccountAddDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: () => [LIST_TAG, PICKER_TAG],
    }),
    // 200: the account's tax-exempt flag, discount percent and payment terms (with the term list) and the stale-edit Version. Read each time the dialog opens: the list DTO has no token.
    getAccountBillingSettings: builder.query<AccountBillingSettingsDto, number>({
      query: (companyId) => ({ url: `${base}/${companyId}/billing-settings` }),
      providesTags: (_result, _error, companyId) => [billingTag(companyId)],
    }),
    // 200: the saved settings with their new Version. A stale Version answers 409 AccountChanged. Also invalidates on an error, so 404 and 409 reload the list and the dialog's read.
    updateAccountBillingSettings: builder.mutation<AccountBillingSettingsDto, { companyId: number; body: AccountBillingSettingsPutDto }>({
      query: ({ companyId, body }) => ({ url: `${base}/${companyId}/billing-settings`, method: 'PUT', body }),
      invalidatesTags: (_result, _error, { companyId }) => [LIST_TAG, billingTag(companyId)],
    }),
  }),
});

export const {
  useGetCompanyAccountsQuery, useFindAccountCandidatesQuery, useAddCompanyAccountMutation, useGetAccountBillingSettingsQuery, useUpdateAccountBillingSettingsMutation,
} = companyAccountsApi;

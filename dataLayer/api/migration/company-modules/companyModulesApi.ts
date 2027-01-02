import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CompanyModuleChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleChangeDto';
import type { CompanyModuleDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleDto';
import type { CompanyModuleHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleHistoryDto';
import type { CompanyModulesDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModulesDto';
import type { CompanyPlanDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyPlanDto';

// api-server's CompanyModulesController (/api/company-modules): which modules the company uses and has, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed; 404 ModuleNotFound; 403 NotAnAccount; 409 ServiceNotAvailable, TrialNotAvailable,
// NoPriceSet, AlreadyIncluded, AlreadyRequested, QuickOrderLimit, NothingToStop, StopAlreadyAsked. Dates are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'company-modules';

export type { CompanyModuleChangeDto, CompanyModuleDto, CompanyModuleHistoryDto, CompanyModulesDto, CompanyPlanDto };

export const companyModulesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyModules: builder.query<CompanyModulesDto, void>({ query: () => ({ url: base }), providesTags: ['CompanyModules'] }),
    getCompanyModuleHistory: builder.query<CompanyModuleHistoryDto, number>({
      query: (page) => ({ url: `${base}/history`, params: { page } }),
      providesTags: ['CompanyModules'],
    }),
    // The wanted state, so a repeat changes nothing. 'Menu' and the list are also reloaded after an unclear answer.
    setCompanyModule: builder.mutation<CompanyModuleDto, { key: string; isOn: boolean }>({
      query: ({ key, isOn }) => ({ url: `${base}/${encodeURIComponent(key)}`, method: 'PUT', body: { IsOn: isOn } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['CompanyModules', 'Menu'],
    }),
    getCompanyPlan: builder.query<CompanyPlanDto, void>({ query: () => ({ url: `${base}/plan` }), providesTags: ['CompanyModules'] }),
    // Each of these is refused when repeated, and none is repeated by itself.
    startServiceTrial: builder.mutation<void, string>({
      query: (key) => ({ url: `${base}/${encodeURIComponent(key)}/trial`, method: 'POST' }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['CompanyModules', 'Menu'],
    }),
    requestService: builder.mutation<void, { key: string; quantity: number }>({
      query: ({ key, quantity }) => ({ url: `${base}/${encodeURIComponent(key)}/request`, method: 'POST', body: { Quantity: quantity } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['CompanyModules', 'Quotes'],
    }),
    askToStopService: builder.mutation<void, string>({
      query: (key) => ({ url: `${base}/${encodeURIComponent(key)}/stop-request`, method: 'POST' }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['CompanyModules'],
    }),
  }),
});

export const {
  useGetCompanyModulesQuery, useGetCompanyModuleHistoryQuery, useSetCompanyModuleMutation, useGetCompanyPlanQuery,
  useStartServiceTrialMutation, useRequestServiceMutation, useAskToStopServiceMutation,
} = companyModulesApi;

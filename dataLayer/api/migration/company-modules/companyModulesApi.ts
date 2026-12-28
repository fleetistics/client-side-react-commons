import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { CompanyModuleChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleChangeDto';
import type { CompanyModuleDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleDto';
import type { CompanyModuleHistoryDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModuleHistoryDto';
import type { CompanyModulesDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyModulesDto';

// api-server's CompanyModulesController (/api/company-modules): which modules the company uses, for any signed-in user.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed; 404 ModuleNotFound.
const base = APP_CONFIG.BASE_API_URL + 'company-modules';

export type { CompanyModuleChangeDto, CompanyModuleDto, CompanyModuleHistoryDto, CompanyModulesDto };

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
  }),
});

export const { useGetCompanyModulesQuery, useGetCompanyModuleHistoryQuery, useSetCompanyModuleMutation } = companyModulesApi;

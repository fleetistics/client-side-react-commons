import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { CompanyLogoDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyLogoDto';
import type { LetterheadDto } from '@/client-side.Commons/dataLayer/open-api/models/LetterheadDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { CompanyLogoDto, LetterheadDto };

/** One document the caller can open, one seller (a statement), or neither for the caller's own head. */
export type LetterheadTarget = { documentId?: number; sellerCompanyId?: number };

// api-server's CompanyProfileController: the company's logo and the head of printed documents.
// Errors: 400 FileRejected; 404 DocumentNotFound; 409 LogoChanged; 503 FileStorageUnavailable.
const logo = APP_CONFIG.BASE_API_URL + 'companies/current/logo';
const once = { retryCondition: () => false };

export const companyProfileApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyLogo: builder.query<CompanyLogoDto, void>({ query: () => ({ url: logo }), providesTags: ['CompanyProfile'] }),
    // The request body is the file itself.
    putCompanyLogo: builder.mutation<CompanyLogoDto, File>({
      // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
      query: (file) => ({ url: logo, method: 'PUT', body: new Blob([file], { type: 'application/octet-stream' }), timeout: 60 * 1000 }),
      extraOptions: once,
      invalidatesTags: ['CompanyProfile'],
    }),
    deleteCompanyLogo: builder.mutation<void, void>({ query: () => ({ url: logo, method: 'DELETE' }), invalidatesTags: ['CompanyProfile'] }),
    getLetterhead: builder.query<LetterheadDto, LetterheadTarget>({
      query: (params) => ({ url: APP_CONFIG.BASE_API_URL + 'billing/letterhead', params }),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetCompanyLogoQuery, usePutCompanyLogoMutation, useDeleteCompanyLogoMutation } = companyProfileApi;

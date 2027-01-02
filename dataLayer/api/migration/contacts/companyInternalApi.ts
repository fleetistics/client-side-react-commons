import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { CompanyCommunicationPageDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyCommunicationPageDto';
import type { CompanyInternalDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyInternalDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's CompanyInternalController (/api/contacts/companies/{id}/...): tags, top issues, internal notes and sent emails of a company
// contact, for the caller's company only. Dates are Unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'contacts/companies';

const tag = (companyId: number) => ({ type: 'Contacts', id: `INTERNAL-${companyId}` }) as const;
const tags = (companyId: number) => [{ type: 'Contacts', id: 'ALL' } as const, tag(companyId)];

export const companyInternalApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyInternal: builder.query<CompanyInternalDto, number>({
      query: (companyId) => `${base}/${companyId}/internal`,
      providesTags: (_result, _error, companyId) => tags(companyId),
    }),
    addCompanyTag: builder.mutation<CompanyInternalDto, { companyId: number; name: string }>({
      query: ({ companyId, name }) => ({ url: `${base}/${companyId}/tags`, method: 'POST', body: { Name: name } }),
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    removeCompanyTag: builder.mutation<CompanyInternalDto, { companyId: number; tagId: number }>({
      query: ({ companyId, tagId }) => ({ url: `${base}/${companyId}/tags/${tagId}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    // `read` is the list as it was shown: the server refuses when somebody changed it since.
    saveCompanyIssues: builder.mutation<CompanyInternalDto, { companyId: number; issues: string[]; read: string[] }>({
      query: ({ companyId, issues, read }) => ({ url: `${base}/${companyId}/issues`, method: 'PUT', body: { Issues: issues, Read: read } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    // [Idempotent]: the same key is sent again while the answer is unknown.
    addCompanyNote: builder.mutation<CompanyInternalDto, { companyId: number; text: string; notifyUserId?: number; key: string }>({
      query: ({ companyId, text, notifyUserId, key }) => ({
        url: `${base}/${companyId}/notes`, method: 'POST', body: { Text: text, NotifyUserId: notifyUserId }, headers: { 'Idempotency-Key': key },
      }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    setCompanyNoteFavorite: builder.mutation<CompanyInternalDto, { companyId: number; noteId: number; favorite: boolean }>({
      query: ({ companyId, noteId, favorite }) => ({ url: `${base}/${companyId}/notes/${noteId}`, method: 'PATCH', body: { IsFavorite: favorite } }),
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    deleteCompanyNote: builder.mutation<CompanyInternalDto, { companyId: number; noteId: number }>({
      query: ({ companyId, noteId }) => ({ url: `${base}/${companyId}/notes/${noteId}`, method: 'DELETE' }),
      invalidatesTags: (_result, _error, { companyId }) => [tag(companyId)],
    }),
    getCompanyCommunications: builder.query<CompanyCommunicationPageDto, { companyId: number; search?: string; page: number; quotes: boolean }>({
      query: ({ companyId, search, page, quotes }) => ({
        url: `${base}/${companyId}/communications`, params: { Page: page, Quotes: quotes, ...(search ? { Search: search } : {}) },
      }),
      // A message sent anywhere in Contacts logs an activity.
      providesTags: [{ type: 'Activities', id: 'ALL' }, { type: 'Contacts', id: 'ALL' }],
    }),
  }),
});

export const {
  useGetCompanyInternalQuery, useLazyGetCompanyInternalQuery, useAddCompanyTagMutation, useRemoveCompanyTagMutation, useSaveCompanyIssuesMutation, useAddCompanyNoteMutation,
  useSetCompanyNoteFavoriteMutation, useDeleteCompanyNoteMutation, useGetCompanyCommunicationsQuery,
} = companyInternalApi;

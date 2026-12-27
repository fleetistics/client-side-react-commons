import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SupportCaseAdminCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseAdminCreateDto';
import type { SupportCaseAdminDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseAdminDto';
import type { SupportCaseAdminPageDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseAdminPageDto';
import type { SupportCaseAdminSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseAdminSummaryDto';
import type { SupportCaseCompanyDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseCompanyDto';
import type { SupportCaseContactsDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseContactsDto';
import type { SupportCaseExportDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseExportDto';
import type { SupportCaseFileDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseFileDto';
import type { SupportCaseMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseMessageDto';
import type { SupportCaseSaveDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseSaveDto';
import type { SupportCaseStaffDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseStaffDto';

// api-server's SupportCasesAdminController (/api/support-cases-admin): the support cases of all companies, for the operator's staff.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), FileRejected (errors.File); 403 NotSiteOwner (every endpoint); 404 CaseNotFound, CompanyNotFound, FileNotFound, FileMissing;
//   409 CaseClosed, CaseChanged (changed: names of what differs; changedBy), TooManyFiles; 503 FileStorageUnavailable. 401 is handled by the shared API layer.
// CreationDate and LastActivityDate are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'support-cases-admin';

export type {
  SupportCaseAdminCreateDto, SupportCaseAdminDto, SupportCaseAdminPageDto, SupportCaseAdminSummaryDto, SupportCaseCompanyDto, SupportCaseContactsDto,
  SupportCaseExportDto, SupportCaseSaveDto, SupportCaseStaffDto,
};

export type SupportCaseAdminFilter = {
  companyId?: number; search?: string; person?: string; role?: string; categoryId?: number; statusId?: number; priorityId?: number; needs?: string;
  sort: string; descending: boolean;
};

/** A file of up to 10 MB, or an export of many thousands of cases, may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 10 * 60 * 1000;

/** A file becomes an object URL, so no file bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function fileUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const supportCasesAdminApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSupportCasesAdmin: builder.query<SupportCaseAdminPageDto, SupportCaseAdminFilter & { page: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: ['SupportCases'],
    }),
    // 200: the figures over all cases.
    getSupportCasesAdminSummary: builder.query<SupportCaseAdminSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['SupportCases'],
    }),
    // 200: the CSV text. Asked for by the Export button only: no tag, and nothing is kept.
    exportSupportCasesAdmin: builder.query<SupportCaseExportDto, SupportCaseAdminFilter>({
      query: (params) => ({ url: `${base}/export`, params, timeout: LONG_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
    }),
    getSupportCaseCompanies: builder.query<SupportCaseCompanyDto[], { search?: string; forNewCase?: boolean }>({
      query: (params) => ({ url: `${base}/companies`, params }),
    }),
    getSupportCaseContacts: builder.query<SupportCaseContactsDto, { companyId: number; search?: string }>({
      query: ({ companyId, search }) => ({ url: `${base}/companies/${companyId}/contacts`, params: { search } }),
    }),
    getSupportCaseStaff: builder.query<SupportCaseStaffDto[], void>({
      query: () => ({ url: `${base}/staff` }),
    }),
    getSupportCaseAdmin: builder.query<SupportCaseAdminDto, number>({
      query: (number) => ({ url: `${base}/${number}` }),
      providesTags: ['SupportCases'],
    }),
    // 200: the case, also the one already made with this RequestKey.
    createSupportCaseAdmin: builder.mutation<SupportCaseAdminDto, SupportCaseAdminCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 200: the case. The Seen fields are what the user saw; a save that changes nothing answers 200.
    saveSupportCaseAdmin: builder.mutation<SupportCaseAdminDto, SupportCaseSaveDto & { number: number }>({
      query: ({ number, ...body }) => ({ url: `${base}/${number}`, method: 'PUT', body }),
      extraOptions: { retryCondition: () => false },
      // Also after an error, so a refused save shows what is there now.
      invalidatesTags: ['SupportCases'],
    }),
    addSupportCaseAdminMessage: builder.mutation<SupportCaseMessageDto, { number: number; body: string; key: string }>({
      query: ({ number, body, key }) => ({ url: `${base}/${number}/messages`, method: 'POST', body: { Body: body, RequestKey: key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 201. [Idempotent].
    addSupportCaseNote: builder.mutation<SupportCaseAdminDto, { number: number; body: string; key: string }>({
      query: ({ number, body, key }) => ({ url: `${base}/${number}/notes`, method: 'POST', body: { Body: body }, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 201: the request body is the file itself. [Idempotent]. The customer sees the file.
    addSupportCaseAdminFile: builder.mutation<SupportCaseFileDto, { number: number; file: File; key: string }>({
      query: ({ number, file, key }) => ({
        url: `${base}/${number}/files`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
        timeout: LONG_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 200: the file as an object URL that lives as long as something shows it.
    getSupportCaseAdminFile: builder.query<string, { number: number; fileId: number }>({
      query: ({ number, fileId }) => ({ url: `${base}/${number}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: LONG_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
      async onCacheEntryAdded(_arg, { cacheDataLoaded, cacheEntryRemoved, getCacheEntry }) {
        try {
          await cacheDataLoaded;
        } catch {
          return;
        }
        const url = getCacheEntry().data;
        await cacheEntryRemoved;
        if (url) URL.revokeObjectURL(url);
      },
    }),
  }),
});

export const {
  useGetSupportCasesAdminQuery, useGetSupportCasesAdminSummaryQuery, useLazyExportSupportCasesAdminQuery, useGetSupportCaseCompaniesQuery,
  useGetSupportCaseContactsQuery, useGetSupportCaseStaffQuery, useGetSupportCaseAdminQuery, useCreateSupportCaseAdminMutation, useSaveSupportCaseAdminMutation,
  useAddSupportCaseAdminMessageMutation, useAddSupportCaseNoteMutation, useAddSupportCaseAdminFileMutation, useGetSupportCaseAdminFileQuery,
  useLazyGetSupportCaseAdminFileQuery,
} = supportCasesAdminApi;

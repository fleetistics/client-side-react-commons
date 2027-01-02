import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SupportCaseChangeDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseChangeDto';
import type { SupportCaseCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseCreateDto';
import type { SupportCaseDefaultsDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseDefaultsDto';
import type { SupportCaseDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseDto';
import type { SupportCaseFileDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseFileDto';
import type { SupportCaseMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseMessageDto';
import type { SupportCasePageDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCasePageDto';
import type { SupportCaseRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseRowDto';
import type { SupportCaseSummaryDto } from '@/client-side.Commons/dataLayer/open-api/models/SupportCaseSummaryDto';

// api-server's SupportCasesController (/api/support-cases): the cases of the caller's company with Fleetistics. Any member may call. Nothing is deleted or sent.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>), FileRejected (errors.File); 404 CaseNotFound, FileNotFound, FileMissing;
//   409 CaseClosed, CaseChanged (currentStatusId, changedBy), TooManyFiles; 503 FileStorageUnavailable. 401 is handled by the shared API layer.
// CreationDate and LastActivityDate are unix seconds. A case is addressed by its number.
const base = APP_CONFIG.BASE_API_URL + 'support-cases';

export type {
  SupportCaseChangeDto, SupportCaseCreateDto, SupportCaseDefaultsDto, SupportCaseDto, SupportCaseFileDto, SupportCaseMessageDto, SupportCasePageDto,
  SupportCaseRowDto, SupportCaseSummaryDto,
};

export type SupportCaseListQuery = {
  search?: string; person?: string; role?: string; statusId?: number; priorityId?: number; sort: string; descending: boolean; page: number;
};

/** A file of up to 10 MB may not fit the shared 10 s limit, and is not sent or read three times on a failure. */
const FILE_TIMEOUT_MS = 10 * 60 * 1000;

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

export const supportCasesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: twenty cases and the number of matching ones.
    getSupportCases: builder.query<SupportCasePageDto, SupportCaseListQuery>({
      query: (params) => ({ url: base, params }),
      providesTags: ['SupportCases'],
    }),
    // 200: the figures of the whole company.
    getSupportCaseSummary: builder.query<SupportCaseSummaryDto, void>({
      query: () => ({ url: `${base}/summary` }),
      providesTags: ['SupportCases'],
    }),
    // 200: what the new case window is filled with.
    getSupportCaseDefaults: builder.query<SupportCaseDefaultsDto, void>({
      query: () => ({ url: `${base}/defaults` }),
      keepUnusedDataFor: 0,
    }),
    // 200: the case with its messages, files and history.
    getSupportCase: builder.query<SupportCaseDto, number>({
      query: (number) => ({ url: `${base}/${number}` }),
      providesTags: ['SupportCases'],
    }),
    // 200: the case, also the one already made with this RequestKey. The screen decides about retries, so none here.
    createSupportCase: builder.mutation<SupportCaseDto, SupportCaseCreateDto>({
      query: (body) => ({ url: base, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      // A case for a contact writes an activity on them.
      invalidatesTags: (_result, _error, body) => (body.ContactUserId ? ['SupportCases', { type: 'Activities', id: 'ALL' }] : ['SupportCases']),
    }),
    // 200: the message, also the one already stored with this RequestKey.
    addSupportCaseMessage: builder.mutation<SupportCaseMessageDto, { number: number; body: string; key: string }>({
      query: ({ number, body, key }) => ({ url: `${base}/${number}/messages`, method: 'POST', body: { Body: body, RequestKey: key } }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the message may have arrived, or the case was closed.
      invalidatesTags: ['SupportCases'],
    }),
    // 200: the case. SeenStatusId is the status the user saw; Reason is required to reopen.
    changeSupportCaseStatus: builder.mutation<SupportCaseDto, { number: number; action: 'close' | 'reopen'; seenStatusId: number; reason?: string }>({
      query: ({ number, action, seenStatusId, reason }) => ({ url: `${base}/${number}/${action}`, method: 'POST', body: { SeenStatusId: seenStatusId, Reason: reason } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 201: the request body is the file itself. [Idempotent].
    addSupportCaseFile: builder.mutation<SupportCaseFileDto, { number: number; file: File; key: string }>({
      query: ({ number, file, key }) => ({
        url: `${base}/${number}/files`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['SupportCases'],
    }),
    // 200: the file as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
    getSupportCaseFile: builder.query<string, { number: number; fileId: number }>({
      query: ({ number, fileId }) => ({ url: `${base}/${number}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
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
  useGetSupportCasesQuery, useGetSupportCaseSummaryQuery, useGetSupportCaseDefaultsQuery, useGetSupportCaseQuery, useCreateSupportCaseMutation,
  useAddSupportCaseMessageMutation, useChangeSupportCaseStatusMutation, useAddSupportCaseFileMutation, useGetSupportCaseFileQuery, useLazyGetSupportCaseFileQuery,
} = supportCasesApi;

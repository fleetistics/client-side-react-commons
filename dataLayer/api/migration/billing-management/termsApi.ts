import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { TermsTextCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/TermsTextCreateDto';
import type { TermsVersionDto } from '@/client-side.Commons/dataLayer/open-api/models/TermsVersionDto';
import type { TermsVersionRowDto } from '@/client-side.Commons/dataLayer/open-api/models/TermsVersionRowDto';

// api-server's TermsController (/api/billing/terms): the versions of the terms a company's customers agree to. Versions are only added.
// Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>); 404 TermsNotFound, FileNotFound, FileMissing; 409 VersionTaken (errors.Version),
// TermsChanged; 503 FileStorageUnavailable. CreationDate is unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'billing/terms';

export type { TermsTextCreateDto, TermsVersionDto, TermsVersionRowDto };

export type TermsPdfCreate = { title: string; version: string; note: string; file: Blob };

/** A PDF of up to 10 MB may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 10 * 60 * 1000;

/** The file becomes an object URL, so no file bytes go into the store; an error body stays the server's readable ProblemDetails. */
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

export const termsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getTermsVersions: builder.query<TermsVersionRowDto[], void>({
      query: () => ({ url: base }),
      providesTags: ['BillingTerms'],
    }),
    // Not kept: the server checks the content against its SHA-256 each time a version is opened.
    getTermsVersion: builder.query<TermsVersionDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
    }),
    // 200: the PDF as an object URL that lives as long as something shows it.
    getTermsFile: builder.query<string, number>({
      query: (id) => ({ url: `${base}/${id}/file`, responseHandler: fileUrlOrProblem, timeout: LONG_TIMEOUT_MS }),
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
    // The adds are [Idempotent]: the same key is sent again while the answer is unknown. They also invalidate on an error.
    addTermsText: builder.mutation<TermsVersionRowDto, { body: TermsTextCreateDto; key: string }>({
      query: ({ body, key }) => ({ url: `${base}/text`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingTerms'],
    }),
    addTermsPdf: builder.mutation<TermsVersionRowDto, { body: TermsPdfCreate; key: string }>({
      query: ({ body, key }) => {
        const form = new FormData();
        form.append('Title', body.title);
        form.append('Version', body.version);
        form.append('Note', body.note);
        form.append('File', body.file, 'terms.pdf');
        return { url: `${base}/pdf`, method: 'POST', body: form, headers: { 'Idempotency-Key': key }, timeout: LONG_TIMEOUT_MS };
      },
      extraOptions: { retryCondition: () => false },
      invalidatesTags: ['BillingTerms'],
    }),
  }),
});

export const {
  useGetTermsVersionsQuery, useGetTermsVersionQuery, useGetTermsFileQuery, useLazyGetTermsFileQuery, useLazyGetTermsVersionQuery, useAddTermsTextMutation, useAddTermsPdfMutation,
} = termsApi;

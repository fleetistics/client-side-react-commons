import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { FormCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/FormCreateDto';
import type { FormDto } from '@/client-side.Commons/dataLayer/open-api/models/FormDto';
import type { FormFieldDto } from '@/client-side.Commons/dataLayer/open-api/models/FormFieldDto';
import type { FormLogoDto } from '@/client-side.Commons/dataLayer/open-api/models/FormLogoDto';
import type { FormPageDto } from '@/client-side.Commons/dataLayer/open-api/models/FormPageDto';
import type { FormRowDto } from '@/client-side.Commons/dataLayer/open-api/models/FormRowDto';
import type { FormUpdateDto } from '@/client-side.Commons/dataLayer/open-api/models/FormUpdateDto';

// api-server's FormsController (/api/forms): the forms of the caller's company and their logos (Form Builder). Any member may call.
// Errors are ProblemDetails (code in brackets):
//   400 ValidationFailed (errors.<field>, e.g. errors["Fields[3].Label"], the position in the sent list), FileRejected (errors.File);
//   404 FormNotFound, LogoNotFound, FileMissing; 409 FormChanged, FormNotPublished, FormAlreadyPublished; 503 FileStorageUnavailable.
// UpdatedDate and PublishedDate are unix seconds. Deleting hides a form; a published version is never changed.
const base = APP_CONFIG.BASE_API_URL + 'forms';

export type { FormCreateDto, FormDto, FormFieldDto, FormLogoDto, FormPageDto, FormRowDto, FormUpdateDto };

export type FormSort = 'name' | 'category' | 'fields' | 'status' | 'updated';
export type FormListQuery = { statusId?: number; search?: string; sort: FormSort; descending: boolean; page: number };

const LOGO_TIMEOUT_MS = 60 * 1000;

/** A picture becomes an object URL, so no file bytes go into the store; an error body stays the server's readable ProblemDetails. */
async function logoUrlOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return URL.createObjectURL(await response.blob());
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export const formsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: one page of 25, the number of matching forms and the counts per status over all forms.
    getForms: builder.query<FormPageDto, FormListQuery>({
      query: (params) => ({ url: base, params }),
      providesTags: ['Forms'],
    }),
    // 200: the current content (the draft if there is one) with the Version.
    getForm: builder.query<FormDto, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      providesTags: ['Forms'],
    }),
    // 201. [Idempotent]: `key` is a GUID sent as the Idempotency-Key header; a retry resends it, a new one after a final answer.
    createForm: builder.mutation<FormDto, FormCreateDto & { key: string }>({
      query: ({ key, ...body }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['Forms'],
    }),
    // 200: the whole content, saved as the draft or published. Version is required.
    updateForm: builder.mutation<FormDto, { id: number; form: FormUpdateDto }>({
      query: ({ id, form }) => ({ url: `${base}/${id}`, method: 'PUT', body: form }),
      // Also after an error, so a refused change shows what is there now.
      invalidatesTags: ['Forms'],
    }),
    setFormStatus: builder.mutation<FormDto, { id: number; statusId: number; version: string }>({
      query: ({ id, statusId, version }) => ({ url: `${base}/${id}/status`, method: 'POST', body: { StatusId: statusId, Version: version } }),
      invalidatesTags: ['Forms'],
    }),
    // 200: publishes the stored draft of a form that was never published.
    publishForm: builder.mutation<FormDto, { id: number; version: string }>({
      query: ({ id, version }) => ({ url: `${base}/${id}/publish`, method: 'POST', body: { Version: version } }),
      invalidatesTags: ['Forms'],
    }),
    // 201. [Idempotent].
    duplicateForm: builder.mutation<FormDto, { id: number; key: string }>({
      query: ({ id, key }) => ({ url: `${base}/${id}/duplicate`, method: 'POST', body: {}, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['Forms'],
    }),
    // 204.
    deleteForm: builder.mutation<void, { id: number; version: string }>({
      query: ({ id, version }) => ({ url: `${base}/${id}`, method: 'DELETE', params: { version } }),
      invalidatesTags: ['Forms'],
    }),
    // 201: the request body is the file itself. [Idempotent].
    addFormLogo: builder.mutation<FormLogoDto, { file: File; key: string }>({
      query: ({ file, key }) => ({
        url: `${base}/logos`,
        method: 'POST',
        // The type goes with the body: the shared base query drops a Content-Type header for a body that is not JSON.
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'Idempotency-Key': key },
        timeout: LOGO_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
    }),
    // 200: the logo as an object URL that lives as long as something shows it. It has no tag: a stored logo never changes.
    getFormLogo: builder.query<string, number>({
      query: (logoId) => ({ url: `${base}/logos/${logoId}`, responseHandler: logoUrlOrProblem, timeout: LOGO_TIMEOUT_MS }),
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
  useGetFormsQuery, useGetFormQuery, useCreateFormMutation, useUpdateFormMutation, useSetFormStatusMutation, usePublishFormMutation, useDuplicateFormMutation,
  useDeleteFormMutation, useAddFormLogoMutation, useGetFormLogoQuery,
} = formsApi;

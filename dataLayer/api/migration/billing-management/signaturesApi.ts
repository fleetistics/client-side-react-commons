import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { SignatureDetailDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureDetailDto';
import type { SignatureListDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureListDto';
import type { SignatureRecordDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureRecordDto';
import type { SignatureRowDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureRowDto';
import type { SignatureSentDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureSentDto';
import type { SignatureSignDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureSignDto';
import type { SignatureSignerDto } from '@/client-side.Commons/dataLayer/open-api/models/SignatureSignerDto';

// api-server's SignaturesController (/api/billing/signatures): PDFs sent to one person for signature. Errors are ProblemDetails (code in brackets): 400 ValidationFailed (errors.<Field>);
// 404 DocumentNotFound, FileMissing; 409 FileChanged, ContentChanged, DocumentSigned, DocumentDeclined, DocumentWithdrawn, DocumentClosed, NotSigner, SignerUnavailable, NotOpened,
// ConsentChanged, ReminderTooSoon, NotSigned; 503 FileStorageUnavailable, EmailNotAvailable. Times are unix seconds.
const base = APP_CONFIG.BASE_API_URL + 'billing/signatures';

type Optional<T, K extends keyof T> = Required<Omit<T, K>> & Pick<T, K>;
export type SignatureRow = Optional<SignatureRowDto, 'TypeId' | 'SignedAt' | 'QuoteSide'>;
export type SignatureList = Omit<Required<SignatureListDto>, 'Items'> & { Items: SignatureRow[] };
export type SignatureDetail = Optional<SignatureDetailDto, 'Note' | 'OpenedAt' | 'ClosedAt' | 'DeclineReason' | 'LastReminderAt' | 'NextReminderAt' | 'ConsentText'>;
export type SignatureRecord = Optional<SignatureRecordDto, 'Note' | 'IpAddress'>;
export type SignatureSigner = Required<SignatureSignerDto>;
export type SignatureSent = Required<SignatureSentDto>;
export type SignatureSign = Required<SignatureSignDto>;

export type SignatureSend = { name: string; typeId: number; note: string; signerUserId: number; signerCompanyId: number; file: Blob };

/** A PDF of up to 10 MB may not fit the shared 10 s limit. */
const LONG_TIMEOUT_MS = 10 * 60 * 1000;
const LIST_TAG = 'BillingSignatures' as const;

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

export const signaturesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Signed sales quotes are in the list too, so it also follows 'BillingSales'.
    getSignatures: builder.query<SignatureList, { status: string; page: number }>({
      query: (params) => ({ url: base, params }),
      providesTags: [LIST_TAG, 'BillingSales'],
    }),
    getSignatureDocument: builder.query<SignatureDetail, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      extraOptions: { retryCondition: () => false },
      providesTags: [LIST_TAG],
    }),
    getSignatureSigners: builder.query<SignatureSigner[], string>({
      query: (search) => ({ url: `${base}/signers`, params: search ? { search } : {} }),
      keepUnusedDataFor: 0,
    }),
    // [Idempotent]: the same key is sent again while the answer is unknown.
    sendSignatureDocument: builder.mutation<SignatureSent, { body: SignatureSend; key: string }>({
      query: ({ body, key }) => {
        const form = new FormData();
        form.append('Name', body.name);
        form.append('TypeId', String(body.typeId));
        form.append('Note', body.note);
        form.append('SignerUserId', String(body.signerUserId));
        form.append('SignerCompanyId', String(body.signerCompanyId));
        form.append('File', body.file, 'document.pdf');
        return { url: base, method: 'POST', body: form, headers: { 'Idempotency-Key': key }, timeout: LONG_TIMEOUT_MS };
      },
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG],
    }),
    // 200: the PDF as an object URL that lives as long as something shows it. For the signer the server records the first view, and a closed document is refused, so the reads are refreshed either way.
    getSignatureFile: builder.query<string, { id: number; signer: boolean }>({
      query: ({ id }) => ({ url: `${base}/${id}/file`, responseHandler: fileUrlOrProblem, timeout: LONG_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
      async onQueryStarted({ signer }, { queryFulfilled, dispatch }) {
        try {
          await queryFulfilled;
        } catch {
          // The window shows the refusal; the document may have moved on, so the reads are refreshed below.
        }
        if (signer) dispatch(apiSlice.util.invalidateTags([LIST_TAG]));
      },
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
    // The answers invalidate also on an error: a 409 means the document moved on.
    signSignatureDocument: builder.mutation<SignatureDetail, { id: number; body: SignatureSign }>({
      query: ({ id, body }) => ({ url: `${base}/${id}/sign`, method: 'POST', body }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG],
    }),
    declineSignatureDocument: builder.mutation<SignatureDetail, { id: number; reason: string }>({
      query: ({ id, reason }) => ({ url: `${base}/${id}/decline`, method: 'POST', body: { Reason: reason } }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG],
    }),
    withdrawSignatureDocument: builder.mutation<SignatureDetail, number>({
      query: (id) => ({ url: `${base}/${id}/withdraw`, method: 'POST' }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG],
    }),
    remindSignatureSigner: builder.mutation<SignatureDetail, number>({
      query: (id) => ({ url: `${base}/${id}/remind`, method: 'POST' }),
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [LIST_TAG],
    }),
    getSignatureRecord: builder.query<SignatureRecord, number>({
      query: (id) => ({ url: `${base}/${id}/record` }),
      extraOptions: { retryCondition: () => false },
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useGetSignaturesQuery, useGetSignatureDocumentQuery, useGetSignatureSignersQuery, useSendSignatureDocumentMutation, useGetSignatureFileQuery, useSignSignatureDocumentMutation,
  useDeclineSignatureDocumentMutation, useWithdrawSignatureDocumentMutation, useRemindSignatureSignerMutation, useGetSignatureRecordQuery,
} = signaturesApi;

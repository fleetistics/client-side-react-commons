import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { MessageFileDto } from '@/client-side.Commons/dataLayer/open-api/models/MessageFileDto';
import type { SendUserMessageDto } from '@/client-side.Commons/dataLayer/open-api/models/SendUserMessageDto';
import type { UserMessageRowDto } from '@/client-side.Commons/dataLayer/open-api/models/UserMessageRowDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's MessageFilesController: a message with files, and the files the caller may open.
const messages = APP_CONFIG.BASE_API_URL + 'messages';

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

export interface MessageWithFiles {
  body: SendUserMessageDto;
  files: (Blob & { name: string })[];
  key: string;
}

export const messageFilesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // The files of one or a few messages (at most 20), or without ids those of the newest 500 messages with files. A message without files, or whose
    // files the caller may not open, is not in the answer.
    getMessageFiles: builder.query<MessageFileDto[], number[] | undefined>({
      query: (ids) => (ids ? `${messages}/files?${ids.map((id) => `messageIds=${id}`).join('&')}` : `${messages}/files`),
      providesTags: [{ type: 'Messages', id: 'ALL' }],
    }),
    // [Idempotent]: the same key is sent again while the answer is unknown.
    sendMessageWithFiles: builder.mutation<UserMessageRowDto, MessageWithFiles>({
      query: ({ body, files, key }) => {
        const form = new FormData();
        Object.entries(body).forEach(([name, value]) => {
          if (value !== undefined && value !== null) form.append(name, String(value));
        });
        files.forEach((file) => form.append('Files', file, file.name));
        return { url: `${messages}/with-files`, method: 'POST', body: form, headers: { 'Idempotency-Key': key }, timeout: LONG_TIMEOUT_MS };
      },
      extraOptions: { retryCondition: () => false },
      invalidatesTags: [{ type: 'Messages', id: 'ALL' }],
    }),
    // The file as an object URL that lives as long as something shows it.
    getMessageFile: builder.query<string, { messageId: number; fileId: number }>({
      query: ({ messageId, fileId }) => ({ url: `${messages}/${messageId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: LONG_TIMEOUT_MS }),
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

export const { useGetMessageFilesQuery, useSendMessageWithFilesMutation, useLazyGetMessageFileQuery } = messageFilesApi;

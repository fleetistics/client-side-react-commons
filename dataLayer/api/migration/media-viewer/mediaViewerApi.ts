import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MediaViewerMarksDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerMarksDto';
import type { MediaViewerMarksResultDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerMarksResultDto';
import type { MediaViewerPageDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerPageDto';
import type { MediaViewerPersonDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerPersonDto';
import type { MediaViewerRefDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerRefDto';
import type { MediaViewerRowDto } from '@/client-side.Commons/dataLayer/open-api/models/MediaViewerRowDto';

export type { MediaViewerMarksDto, MediaViewerMarksResultDto, MediaViewerPageDto, MediaViewerPersonDto, MediaViewerRefDto, MediaViewerRowDto };
export type MediaViewerFilter = { period?: string; from?: string; to?: string; source?: string; flags: string[]; people: number[]; archived: boolean; page: number };

// api-server's MediaViewerController (/api/media-viewer): the photos of maintenance orders and the photos and videos of incidents of the caller's company.
// Errors: 400 ValidationFailed (errors.<field>), 404 MediaNotFound. The files themselves come from the order and incident endpoints.
const base = APP_CONFIG.BASE_API_URL + 'media-viewer';
// A new or removed photo of an order or incident changes the gallery too.
const TAGS = ['MediaViewer', 'WorkOrders', 'Incidents'] as const;
/** A video of up to 100 MB and a ZIP of up to 300 MB do not fit the shared 10 s limit, and are not read three times on a failure. */
const FILE_TIMEOUT_MS = 30 * 60 * 1000;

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

/** Lists are sent as repeated parameters. */
function listUrl(filter: MediaViewerFilter): string {
  const params = new URLSearchParams({ archived: String(filter.archived), page: String(filter.page) });
  for (const key of ['period', 'from', 'to', 'source'] as const) if (filter[key]) params.set(key, filter[key]);
  filter.flags.forEach((flag) => params.append('flags', flag));
  filter.people.forEach((person) => params.append('people', String(person)));
  return `${base}?${params.toString()}`;
}

export const mediaViewerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMediaViewerItems: builder.query<MediaViewerPageDto, MediaViewerFilter>({ query: (filter) => ({ url: listUrl(filter) }), providesTags: TAGS }),
    getMediaViewerItem: builder.query<MediaViewerRowDto, MediaViewerRefDto>({ query: ({ Source, Id }) => ({ url: `${base}/items/${Source}/${Id}` }), providesTags: TAGS }),
    getMediaViewerPeople: builder.query<MediaViewerPersonDto[], void>({ query: () => ({ url: `${base}/people` }), providesTags: TAGS }),
    setMediaViewerMarks: builder.mutation<MediaViewerMarksResultDto, MediaViewerMarksDto>({
      query: (body) => ({ url: `${base}/marks`, method: 'POST', body }),
      // Also after an error: the marks may have been saved although the answer did not arrive.
      invalidatesTags: ['MediaViewer'],
    }),
    // One file of an order or incident, from their own endpoints, as an object URL. A mutation, so that the caller owns the URL and releases it, also
    // when it arrives after the caller is gone.
    loadMediaViewerFile: builder.mutation<string, { source: string; parentId: number; id: number }>({
      query: ({ source, parentId, id }) => ({
        url: APP_CONFIG.BASE_API_URL + (source === 'order' ? `fleet/work-orders/${parentId}/photos/${id}` : `fleet/incidents/${parentId}/files/${id}`),
        responseHandler: fileUrlOrProblem,
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
    }),
    // 200: the ZIP as an object URL, which the caller releases.
    downloadMediaViewerZip: builder.mutation<string, MediaViewerRefDto[]>({
      query: (items) => ({ url: `${base}/download`, method: 'POST', body: { Items: items }, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
      extraOptions: { retryCondition: () => false },
    }),
  }),
});

export const {
  useGetMediaViewerItemsQuery, useGetMediaViewerItemQuery, useGetMediaViewerPeopleQuery, useSetMediaViewerMarksMutation,
  useLoadMediaViewerFileMutation, useDownloadMediaViewerZipMutation,
} = mediaViewerApi;

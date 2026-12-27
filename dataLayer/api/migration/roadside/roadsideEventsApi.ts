import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { GeoPlace } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather-places';
import type { RoadsideBoardDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideBoardDto';
import type { RoadsideDispatchDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideDispatchDto';
import type { RoadsideEventCreateDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideEventCreateDto';
import type { RoadsideEventDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideEventDto';
import type { RoadsideFileDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideFileDto';
import type { RoadsidePositionDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsidePositionDto';
import type { RoadsideResolveDto } from '@/client-side.Commons/dataLayer/open-api/models/RoadsideResolveDto';

export type { RoadsideBoardDto, RoadsideDispatchDto, RoadsideEventCreateDto, RoadsideEventDto, RoadsideFileDto, RoadsidePositionDto, RoadsideResolveDto };
export type RoadsideStep =
  | { step: 'acknowledge'; body: { Version?: string } }
  | { step: 'dispatch'; body: RoadsideDispatchDto }
  | { step: 'resolve'; body: RoadsideResolveDto }
  | { step: 'cancel'; body: { Version?: string; Reason?: string } };

// api-server's RoadsideController (/api/roadside/events). Errors: 400 ValidationFailed (errors.<field>), 404 EventNotFound or NoPosition,
// 409 OpenEventExists (with eventId and number), EventChanged or WorkOrderRefused. Creating, the steps and file uploads are [Idempotent].
const base = APP_CONFIG.BASE_API_URL + 'roadside/events';

/** A file of up to 100 MB does not fit the shared 10 s limit, and is not sent or read three times on a failure. */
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

export const roadsideEventsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoadsideBoard: builder.query<RoadsideBoardDto, void>({
      query: () => base,
      providesTags: ['RoadsideEvents'],
    }),
    getRoadsideEvent: builder.query<RoadsideEventDto, number>({
      query: (id) => `${base}/${id}`,
      providesTags: ['RoadsideEvents'],
    }),
    createRoadsideEvent: builder.mutation<RoadsideEventDto, { body: RoadsideEventCreateDto; key: string }>({
      query: ({ body, key }) => ({ url: base, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      invalidatesTags: ['RoadsideEvents'],
    }),
    stepRoadsideEvent: builder.mutation<RoadsideEventDto, RoadsideStep & { id: number; key: string }>({
      query: ({ id, step, body, key }) => ({ url: `${base}/${id}/${step}`, method: 'POST', body, headers: { 'Idempotency-Key': key } }),
      // A dispatch may have made a maintenance order.
      invalidatesTags: (_result, _error, arg) => (arg.step === 'dispatch' && arg.body.CreateWorkOrder ? ['RoadsideEvents', 'WorkOrders'] : ['RoadsideEvents']),
    }),
    // Read when asked for: it is where the asset is now.
    getRoadsidePosition: builder.query<RoadsidePositionDto, number>({
      query: (assetId) => `${base}/assets/${assetId}/position`,
      keepUnusedDataFor: 0,
    }),
    // The address at a point (GET /api/geocoding/reverse); no Place when there is none.
    getRoadsideAddress: builder.query<{ Place?: GeoPlace | null }, { lat: number; lon: number }>({
      query: (params) => ({ url: APP_CONFIG.BASE_API_URL + 'geocoding/reverse', params }),
    }),
    // The request body is the file itself. [Idempotent].
    addRoadsideFile: builder.mutation<RoadsideFileDto, { eventId: number; file: File; key: string }>({
      query: ({ eventId, file, key }) => ({
        url: `${base}/${eventId}/files`,
        method: 'POST',
        body: new Blob([file], { type: 'application/octet-stream' }),
        headers: { 'X-File-Name': encodeURIComponent(file.name), 'Idempotency-Key': key },
        timeout: FILE_TIMEOUT_MS,
      }),
      extraOptions: { retryCondition: () => false },
      // Also after an error: the file may have arrived although the answer did not.
      invalidatesTags: ['RoadsideEvents'],
    }),
    // The file as an object URL that lives as long as something shows it. It has no tag: a stored file never changes.
    getRoadsideFile: builder.query<string, { eventId: number; fileId: number }>({
      query: ({ eventId, fileId }) => ({ url: `${base}/${eventId}/files/${fileId}`, responseHandler: fileUrlOrProblem, timeout: FILE_TIMEOUT_MS }),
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
  useGetRoadsideBoardQuery,
  useGetRoadsideEventQuery,
  useCreateRoadsideEventMutation,
  useStepRoadsideEventMutation,
  useLazyGetRoadsidePositionQuery,
  useLazyGetRoadsideAddressQuery,
  useAddRoadsideFileMutation,
  useGetRoadsideFileQuery,
  useLazyGetRoadsideFileQuery,
} = roadsideEventsApi;

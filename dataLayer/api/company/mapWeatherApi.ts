import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type {
  MapWeatherFieldRef,
  MapWeatherLayers,
  MapWeatherRadarLatest,
  MapWeatherRoad,
} from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';
import { putCachedField, getCachedField } from '@/client-side.Commons/services/map-weather/field-cache';
import { decodeField, parseFieldRange, readExifText } from '@/client-side.Commons/services/map-weather/weather-field';

// Mirrors api-server's company map weather (server-side-base-api-server/companyMapWeather_spec.md, section 4). The DTO types are narrowed by
// hand in dataLayer/model/map-weather until the server exists and the OpenAPI models can be generated.
//
//   GET /api/map-weather/layers                     200 MapWeatherLayers (Enabled false and an empty list when the switch is off)
//   GET /api/map-weather/fields/{key}/{hour}        200 the provider's JPEG byte for byte, with X-Weather-Scale and X-Weather-Offset
//     404 the frame does not exist (a future hour not published yet), or the key is not a field layer
//     400 an hour that is not on the hour or outside the layer's window; 502 the provider failed; 503 the key is not configured
//   GET /api/map-weather/radar/latest               200 { Time }; 404 when no frame was found in the last 3 hours
//   GET /api/map-weather/radar/{time}/{z}/{x}/{y}.png   read by MapLibre itself (map transformRequest adds the token)
//   GET /api/map-weather/road                       200 MapWeatherRoad for the devices of the caller's company
//     403 the caller is not an active user of the company; 410 the company is not an active Account company
// The error codes are not fixed yet; branch on the status only (getErrorStatus). A retry of a GET repeats the same answer.
//
// The field download is the one unusual call (client spec section 4): the answer is binary and decodes into 8 to 16 MB of numbers that
// must not go into the Redux store. `downloadWeatherField` is a queryFn that decodes the picture, puts the numbers in the module's own
// field cache (services/map-weather/field-cache.ts) and returns only a key to RTK Query. Call it only through `fetchWeatherField`.
const base = APP_CONFIG.BASE_API_URL + 'map-weather';

/** Turns a URL from the layer list into an absolute one: absolute stays, `/api/...` gets the server's origin. */
export function resolveWeatherUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const origin = APP_CONFIG.BASE_API_URL.replace(/\/api\/$/, '');
  return origin + (url.startsWith('/') ? url : '/' + url);
}

/** Whether MapLibre's request is one of ours: the API's `map-weather` routes get the bearer token, nothing else does. */
export function isWeatherApiUrl(url: string): boolean {
  return url.startsWith(APP_CONFIG.BASE_API_URL) && url.includes('/api/map-weather/');
}

/** The pixels of a picture, as the portal's decoder (canvas based, so not here) returns them. */
export type DecodedPicture = { px: ArrayLike<number>; width: number; height: number };
type PictureDecoder = (bytes: ArrayBuffer) => Promise<DecodedPicture>;
let pictureDecoder: PictureDecoder | undefined;

/** Registered once by the app: decoding needs a canvas, which the shared code does not assume (the React Native app has none). */
export function setPictureDecoder(decoder: PictureDecoder | undefined): void {
  pictureDecoder = decoder;
}

/**
 * The success body is binary; an error body is the server's JSON ProblemDetails and must stay readable by apiError.ts (and serializable:
 * RTK Query puts it in the store), so only a successful answer is read as an ArrayBuffer.
 */
async function pictureOrProblem(response: Response): Promise<unknown> {
  if (response.ok) return response.arrayBuffer();
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export type WeatherFieldRequest = {
  /** The layer key, for the URL. */
  key: string;
  /** Unix seconds, a multiple of 3600. */
  hour: number;
  /** Where the decoded numbers are kept (fieldCacheId). */
  cacheId: string;
};

export const mapWeatherApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMapWeatherLayers: builder.query<MapWeatherLayers, void>({
      query: () => ({ url: `${base}/layers` }),
      providesTags: ['MapWeather'],
    }),
    getMapWeatherRadarLatest: builder.query<MapWeatherRadarLatest, string>({
      // The argument is the layer list's LatestUrl.
      query: (latestUrl) => ({ url: resolveWeatherUrl(latestUrl) }),
      keepUnusedDataFor: 0,
      providesTags: ['MapWeather'],
    }),
    getMapWeatherRoad: builder.query<MapWeatherRoad, string>({
      // The argument is the layer's Vehicles.Url.
      query: (url) => ({ url: resolveWeatherUrl(url) }),
      keepUnusedDataFor: 0,
      providesTags: ['MapWeather'],
    }),
    downloadWeatherField: builder.query<MapWeatherFieldRef, WeatherFieldRequest>({
      queryFn: async (request, _api, _extraOptions, baseQuery) => {
        if (!getCachedField(request.cacheId)) {
          if (!pictureDecoder) return { error: { status: 'CUSTOM_ERROR', error: 'No picture decoder registered' } };
          const result = await baseQuery({
            url: `${base}/fields/${encodeURIComponent(request.key)}/${request.hour}`,
            responseHandler: pictureOrProblem,
          });
          if (result.error) return { error: result.error };
          const buffer = result.data as ArrayBuffer;
          const headers = (result.meta as { response?: Response } | undefined)?.response?.headers;
          const scale = Number(headers?.get('X-Weather-Scale') ?? 1);
          const offset = Number(headers?.get('X-Weather-Offset') ?? 0);
          const range = parseFieldRange(readExifText(new Uint8Array(buffer, 0, Math.min(buffer.byteLength, 8000))));
          if (!range) return { error: { status: 'PARSING_ERROR', originalStatus: 200, data: 'The weather picture has no value range', error: 'The weather picture has no value range' } };
          const picture = await pictureDecoder(buffer);
          putCachedField(request.cacheId, decodeField(picture.px, picture.width, picture.height, range, scale, offset, request.hour));
        }
        return { data: { cacheId: request.cacheId, time: request.hour } };
      },
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetMapWeatherLayersQuery, useGetMapWeatherRoadQuery } = mapWeatherApi;

/**
 * One field download. Resolves when the decoded numbers are in the field cache (read them with getCachedField(cacheId)); throws the RTK error
 * object on failure (read it with getErrorStatus). The store is a parameter so tests can pass their own.
 */
export function fetchWeatherField(dispatch: (action: any) => any, request: WeatherFieldRequest): Promise<void> {
  return sharedCall(`field:${request.cacheId}`, async () => {
    await dispatch(mapWeatherApi.endpoints.downloadWeatherField.initiate(request, { subscribe: false, forceRefetch: true })).unwrap();
  });
}

/**
 * Two callers asking for the same thing at once (React's double effect, a quick layer switch back) share one call: RTK Query answers the second
 * `initiate(..., { forceRefetch: true })` of a request already running at once, before the first has finished.
 */
const inFlight = new Map<string, Promise<unknown>>();
function sharedCall<T>(key: string, run: () => Promise<T>): Promise<T> {
  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;
  const call = run().finally(() => inFlight.delete(key));
  inFlight.set(key, call);
  return call;
}

/** The newest radar frame time. Throws the RTK error object on failure (404: none in the last 3 hours). */
export function fetchRadarLatest(dispatch: (action: any) => any, latestUrl: string): Promise<number> {
  return sharedCall(`radar:${latestUrl}`, async () => {
    const answer = await dispatch(mapWeatherApi.endpoints.getMapWeatherRadarLatest.initiate(latestUrl, { subscribe: false, forceRefetch: true })).unwrap();
    return (answer as MapWeatherRadarLatest).Time;
  });
}

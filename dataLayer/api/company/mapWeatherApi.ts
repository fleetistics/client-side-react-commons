import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type {
  MapWeatherFieldRef,
  MapWeatherForecast,
  MapWeatherForecastQuery,
  MapWeatherLayers,
  MapWeatherRadarFrames,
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
//   GET /api/map-weather/radar/frames               200 MapWeatherRadarFrames (v2, server plan S2); an older server answers 404 and `latest` is used
//   GET /api/map-weather/forecast?deviceId= | ?company=true | ?lat=&lon=   200 MapWeatherForecast (v2, server plan S3)
//     404 ForecastDeviceNotFound | NoCompanyLocation; 503 ForecastNotSubscribed (the key's account has no One Call subscription) | WeatherNotConfigured;
//     400 ForecastRequestInvalid; 403/410 as the company map; 502 the provider failed. The reason code is in the ProblemDetails (getErrorCode).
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
    getMapWeatherRadarFrames: builder.query<MapWeatherRadarFrames, void>({
      query: () => ({ url: `${base}/radar/frames` }),
      keepUnusedDataFor: 0,
      providesTags: ['MapWeather'],
    }),
    getMapWeatherForecast: builder.query<MapWeatherForecast, MapWeatherForecastQuery>({
      query: (place) => ({
        url: `${base}/forecast`,
        // The server rounds places to 0.05 degrees and caches them 10 minutes; the portal's own refresh asks again by polling or by the Refresh button.
        params: 'deviceId' in place ? { deviceId: place.deviceId } : 'company' in place ? { company: true } : { lat: place.lat, lon: place.lon },
      }),
      keepUnusedDataFor: 60,
      providesTags: ['MapWeather'],
    }),
    // The forecast of a place picked in Weather Pro (search result, coordinates, saved place), asked only when it is picked (never while typing, never polled: One Call is
    // about 1,000 calls a day for the whole platform). The argument is the point rounded to 0.1 degrees (forecast-point.ts), so the same place twice is one entry,
    // kept 10 minutes like the server's own cache. The Refresh button asks again.
    getMapWeatherPlaceForecast: builder.query<MapWeatherForecast, { lat: number; lon: number }>({
      query: ({ lat, lon }) => ({ url: `${base}/forecast`, params: { lat, lon } }),
      keepUnusedDataFor: 600,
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

export const { useGetMapWeatherLayersQuery, useGetMapWeatherRoadQuery, useGetMapWeatherForecastQuery, useGetMapWeatherPlaceForecastQuery } = mapWeatherApi;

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

/**
 * The radar's observed frame and its forecast window (v2). A server without `radar/frames` (404) is asked for `latest` instead and answers with no forecast;
 * a 404 from `latest` too means no radar data at all and is thrown for the caller to read with getErrorStatus.
 */
export async function fetchRadarFrames(dispatch: (action: any) => any, latestUrl: string): Promise<MapWeatherRadarFrames> {
  return sharedCall(`radar-frames:${latestUrl}`, async () => {
    try {
      return (await dispatch(mapWeatherApi.endpoints.getMapWeatherRadarFrames.initiate(undefined, { subscribe: false, forceRefetch: true })).unwrap()) as MapWeatherRadarFrames;
    } catch (error) {
      const status = (error as { status?: unknown } | undefined)?.status;
      if (status !== 404) throw error;
      const answer = await dispatch(mapWeatherApi.endpoints.getMapWeatherRadarLatest.initiate(latestUrl, { subscribe: false, forceRefetch: true })).unwrap();
      return { LatestObserved: (answer as MapWeatherRadarLatest).Time, StepSeconds: 600 };
    }
  });
}

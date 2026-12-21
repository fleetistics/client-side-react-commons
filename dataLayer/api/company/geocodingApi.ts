import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { GeoSearch } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather-places';

// Mirrors api-server's GeocodingController (server-side-base-api-server/Controllers/migration/Geocoding).
//
//   GET /api/geocoding/search?q=&autocomplete=&limit=&near=   200 GeoSearch (an empty Places is a normal answer: nothing found)
//     400 ValidationFailed (no text, limit out of 1..10, bad near); 404 NotFound when `Geocoding:Enabled` is off; 503 when every provider failed.
//     Any signed-in user may call it. Nothing is stored for `autocomplete=true`.
//
// The map's search box asks after a typing pause only, and cancels the call of the text before (abort on the lazy trigger's promise).
const base = APP_CONFIG.BASE_API_URL + 'geocoding';

/** `near` is the map centre rounded to 0.1 degrees (a bias, not an address), so a small pan does not make a new cache entry. */
export type GeocodingSearchArg = { q: string; near?: { lat: number; lon: number } };

export const geocodingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    searchGeocoding: builder.query<GeoSearch, GeocodingSearchArg>({
      query: ({ q, near }) => ({
        url: `${base}/search`,
        params: { q, autocomplete: true, limit: 5, ...(near ? { near: `${near.lat},${near.lon}` } : {}) },
      }),
      keepUnusedDataFor: 300,
    }),
  }),
});

export const { useLazySearchGeocodingQuery } = geocodingApi;

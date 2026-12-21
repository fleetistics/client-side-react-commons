import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { WeatherAlertAreas, WeatherAlertDetails, WeatherAlertRefs, WeatherAlertStatus } from '@/client-side.Commons/dataLayer/model/map-weather/weather-alerts';

// Alert shapes and details (server plan S5):
//   GET /api/weather-alerts/areas            200 GeoJSON FeatureCollection of every active alert's simplified outline (properties `id`, `areaVersion`); ETag, gzip.
//                                            The browser's own HTTP cache answers the conditional request; RTK Query keeps nothing for long.
//                                            `includeMarine=false` leaves the marine outlines out (the portal's Marine switch).
//   GET /api/weather-alerts/refs             200 WeatherAlertRefs: kinds, levels (with colours), severities. ETag; asked once, kept for a day.
//   GET /api/weather-alerts/{id}/area?v=     200 the full outline of one alert (a GeoJSON Feature); immutable per version, so it can be cached for a year.
//   GET /api/weather-alerts/{id}             200 WeatherAlertDetails: description and instructions, times, and the caller's company's vehicles in it.
//   GET /api/weather-alerts/status           200 WeatherAlertStatus: is the feeder up to date (server cache 30 s); the portal asks every 60 s while the Pro alerts are on.
//   403/410 as the company map. All three need a signed-in user of an active company.
const base = APP_CONFIG.BASE_API_URL + 'weather-alerts';

export const weatherAlertsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getWeatherAlertRefs: builder.query<WeatherAlertRefs, void>({
      query: () => ({ url: `${base}/refs` }),
      keepUnusedDataFor: 86400,
    }),
    getWeatherAlertAreas: builder.query<WeatherAlertAreas, { key: string; includeMarine: boolean }>({
      // `key` is `areasKey(alerts)`: it changes when an alert is added or removed or gets a new AreaVersion, which is when the outlines are fetched again.
      query: ({ includeMarine }) => ({ url: `${base}/areas`, params: includeMarine ? undefined : { includeMarine: false } }),
      keepUnusedDataFor: 60,
    }),
    getWeatherAlertArea: builder.query<GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>, { id: number; version: number }>({
      query: ({ id, version }) => ({ url: `${base}/${id}/area`, params: { v: version } }),
      keepUnusedDataFor: 300,
    }),
    getWeatherAlertStatus: builder.query<WeatherAlertStatus, void>({
      query: () => ({ url: `${base}/status` }),
      keepUnusedDataFor: 120,
    }),
    getWeatherAlertDetails: builder.query<WeatherAlertDetails, number>({
      query: (id) => ({ url: `${base}/${id}` }),
      keepUnusedDataFor: 120,
    }),
  }),
});

export const { useGetWeatherAlertRefsQuery, useGetWeatherAlertAreasQuery, useGetWeatherAlertAreaQuery, useGetWeatherAlertDetailsQuery, useGetWeatherAlertStatusQuery } = weatherAlertsApi;

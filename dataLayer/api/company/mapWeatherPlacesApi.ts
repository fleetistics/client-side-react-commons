import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type { MapWeatherPlace, MapWeatherPlaceCreate } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather-places';

// Mirrors api-server's saved places (server-side-base-api-server/companyMapWeatherPlaces_plan.md). Weather Pro only; every call is scoped to the user and the company of the token.
//
//   GET    /api/map-weather/places        200 MapWeatherPlace[] sorted by name (case-insensitive), Cache-Control no-store; 404 when MapWeather is switched off
//   POST   /api/map-weather/places        201 the new place; 400 PlaceInvalid (name empty or over 60, coordinates or zoom out of range);
//                                         409 PlaceNameTaken (same name for this user in this company, ignoring case); 409 PlaceLimitReached (20 places)
//   DELETE /api/map-weather/places/{id}   204; 404 when the place is not there or not the caller's
//
// The POST is not idempotent and `apiSlice` retries network errors and 5xx: a retry of a POST that did arrive answers 409 PlaceNameTaken, and the list refresh that
// follows shows the place that was saved. The dialog shows that 409 as its inline error.
// No address text is ever stored; "Undo" after a delete is a new POST with the same data (the place gets a new id).
const base = APP_CONFIG.BASE_API_URL + 'map-weather/places';

const LIST_TAG = { type: 'MapWeatherPlaces', id: 'LIST' } as const;

export const mapWeatherPlacesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMapWeatherPlaces: builder.query<MapWeatherPlace[], void>({
      query: () => ({ url: base }),
      providesTags: [LIST_TAG],
    }),
    createMapWeatherPlace: builder.mutation<MapWeatherPlace, MapWeatherPlaceCreate>({
      query: (body) => ({ url: base, method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    deleteMapWeatherPlace: builder.mutation<void, number>({
      query: (id) => ({ url: `${base}/${id}`, method: 'DELETE' }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
});

export const { useGetMapWeatherPlacesQuery, useCreateMapWeatherPlaceMutation, useDeleteMapWeatherPlaceMutation } = mapWeatherPlacesApi;

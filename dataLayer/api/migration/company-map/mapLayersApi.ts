import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { MapCustomerLocationDto } from '@/client-side.Commons/dataLayer/open-api/models/MapCustomerLocationDto';
import type { MapCustomerLocationsDto } from '@/client-side.Commons/dataLayer/open-api/models/MapCustomerLocationsDto';
import type { MapFuelDto } from '@/client-side.Commons/dataLayer/open-api/models/MapFuelDto';
import type { MapLocateDto } from '@/client-side.Commons/dataLayer/open-api/models/MapLocateDto';
import type { MapLocatedDto } from '@/client-side.Commons/dataLayer/open-api/models/MapLocatedDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

export type { MapCustomerLocationDto, MapCustomerLocationsDto, MapFuelDto, MapLocateDto, MapLocatedDto };

// api-server's CompanyMapLayersController (/api/company/map): fuel levels and the customer locations of the company map. Fuel follows the map:
// 403 CompanyMapForbidden, 410 CompanyMapGone. Locate: at most 25 ids, 404 when address lookup is switched off. Nothing is stored.
const base = APP_CONFIG.BASE_API_URL + 'company/map';

export const mapLayersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getMapFuel: builder.query<MapFuelDto[], void>({
      query: () => `${base}/fuel`,
    }),
    getMapCustomerLocations: builder.query<MapCustomerLocationsDto, void>({
      query: () => `${base}/customer-locations`,
      providesTags: ['Contacts'],
    }),
    // Each lookup costs: never sent again by itself.
    locateMapCustomers: builder.mutation<MapLocateDto, number[]>({
      query: (ids) => ({ url: `${base}/customer-locations/locate`, method: 'POST', body: { LocationIds: ids } }),
      extraOptions: { retryCondition: () => false },
    }),
  }),
});

export const { useGetMapFuelQuery, useGetMapCustomerLocationsQuery, useLocateMapCustomersMutation } = mapLayersApi;

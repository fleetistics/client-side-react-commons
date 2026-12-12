import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';
import type {
  CompanyMapContextDelta,
  CompanyMapContextRequest,
} from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import type { CompanyMapDeviceDetailsDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyMapDeviceDetailsDto';
import type { CompanyMapDevicesDetailsRequest } from '@/client-side.Commons/dataLayer/open-api/models/CompanyMapDevicesDetailsRequest';
import type { CompanyMapUserDetailsDto } from '@/client-side.Commons/dataLayer/open-api/models/CompanyMapUserDetailsDto';

// Mirrors api-server's company map context (server-side-base-api-server/companyMapContext_spec.md).
//
//   POST /api/company/map-context   body: CompanyMapContextRequest
//     200  CompanyMapContextDelta    a full reload, or an incremental update with changes
//     204  (null here)               incremental update with no changes: keep the cursor and the member hash
//     403                            the caller may not see the company map
//     410                            the company is missing, not Active, or not an Account company
//   The 403 and 410 error codes are not fixed yet; branch on the status only (getErrorStatus).
//
// This is a poll, not a cache: it is called by CompanyMapContextService, never by a component. Every call has a
// different cursor, so the arguments differ each time, and the answer can hold the whole company. `keepUnusedDataFor: 0`
// plus `subscribe: false` makes RTK Query drop each answer right after the call (verified against RTK Query: the default
// 60 s would keep about a dozen 500-user deltas per minute). Call it only through `fetchCompanyMapContext`.
//
//   GET /api/company/map-context/devices/{id}   CompanyMapDeviceDetailsDto  (a hidden device: identity only)
//   GET /api/company/map-context/users/{id}     CompanyMapUserDetailsDto     (with phone and email)
//     403 / 410 as above; 404 when the item is not on the company map (any more).
//   POST /api/company/map-context/devices/details   body { Ids: number[] } (1 to 50)   CompanyMapDeviceDetailsDto[]
//     The side list's cards on screen. Ids that are not on the company map are simply missing from the answer.
//   Unlike the poll these are ordinary queries: one per opened item or per set of visible cards, kept only while shown
//   (`keepUnusedDataFor: 0`), refreshed by the hook's pollingInterval.
const companyMap = APP_CONFIG.BASE_API_URL + 'company/map-context';

export const companyMapApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyMapContext: builder.query<CompanyMapContextDelta | null, CompanyMapContextRequest>({
      queryFn: async (request, _api, _extraOptions, baseQuery) => {
        const result = await baseQuery({ url: companyMap, method: 'POST', body: request });
        if (result.error) return { error: result.error };
        // A 204 has no body: fetchBaseQuery returns null for it.
        return { data: (result.data ?? null) as CompanyMapContextDelta | null };
      },
      keepUnusedDataFor: 0,
    }),
    getCompanyMapDeviceDetails: builder.query<CompanyMapDeviceDetailsDto, number>({
      query: (deviceId) => ({ url: `${companyMap}/devices/${deviceId}` }),
      keepUnusedDataFor: 0,
    }),
    getCompanyMapDevicesDetails: builder.query<CompanyMapDeviceDetailsDto[], number[]>({
      query: (ids) => ({ url: `${companyMap}/devices/details`, method: 'POST', body: { Ids: ids } satisfies CompanyMapDevicesDetailsRequest }),
      keepUnusedDataFor: 0,
    }),
    getCompanyMapUserDetails: builder.query<CompanyMapUserDetailsDto, number>({
      query: (userId) => ({ url: `${companyMap}/users/${userId}` }),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const { useGetCompanyMapDeviceDetailsQuery, useGetCompanyMapDevicesDetailsQuery, useGetCompanyMapUserDetailsQuery } = companyMapApi;

/**
 * One poll of the company map context. Returns the delta, or null for a 204. Throws the RTK error object on
 * failure (read it with getErrorStatus from core/apiError). The store is a parameter so tests can pass their own.
 */
export async function fetchCompanyMapContext(
  dispatch: (action: any) => any,
  request: CompanyMapContextRequest,
): Promise<CompanyMapContextDelta | null> {
  return await dispatch(
    companyMapApi.endpoints.getCompanyMapContext.initiate(request, { subscribe: false, forceRefetch: true }),
  ).unwrap();
}

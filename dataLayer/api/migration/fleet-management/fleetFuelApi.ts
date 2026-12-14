import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { FleetFuelDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetFuelDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's FleetFuelController (GET /api/fleet/fuel): fuel, distance, idle fuel and economy of the company's devices (phones left out)
// over a range, as a whole and per bucket of days. Read-only, no polling. Types are generated from the OpenAPI.
// Errors are ProblemDetails: 400 FleetFuelPeriodInvalid (the detail names the broken rule: the page shows it), 400 ValidationFailed
// (a parameter missing or not a number: the page never sends that), 400 FleetFuelBranchInvalid (branch is not "none" or a unit id: the page never sends that).
// The optional `branch` (a unit id or "none" = devices with no asset or an asset without a branch) limits the device set before totals, buckets and rows.
// Each device carries its asset (AssetId, AssetCode, AssetName) and branch (OrgUnitId, OrgUnitName) when it has one. 401 is handled by the shared API layer.
const base = APP_CONFIG.BASE_API_URL + 'fleet/fuel';

/** Unix seconds, whole hours (the server rounds down to the hour); bucketDays is 1 or 7. */
export type FleetFuelRequest = { from: number; to: number; bucketDays: 1 | 7; branch?: number | 'none' };

const LIST_TAG = { type: 'FleetFuel', id: 'LIST' } as const;

export const fleetFuelApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: the fleet totals, one entry per device and one per bucket; 400 FleetFuelPeriodInvalid.
    getFleetFuel: builder.query<FleetFuelDto, FleetFuelRequest>({
      query: ({ from, to, bucketDays, branch }) => ({ url: base, params: branch === undefined ? { from, to, bucketDays } : { from, to, bucketDays, branch } }),
      providesTags: [LIST_TAG],
    }),
  }),
});

export const { useGetFleetFuelQuery } = fleetFuelApi;

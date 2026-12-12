import { apiSlice } from '@/client-side.Commons/dataLayer/core/apiSlice';
import type { FleetDeviceDto } from '@/client-side.Commons/dataLayer/open-api/models/FleetDeviceDto';
import { APP_CONFIG } from '@/client-side.Impl/config/app-config';

// api-server's FleetDevicesController (/api/fleet/devices): the GPS devices of the caller's company (Active and MobileLogOutInactive),
// read-only. Every user of the company sees every device. Types are generated from the OpenAPI.
// Errors are ProblemDetails: the list has none of its own (401 is handled by the shared API layer); the single-device read answers 404
// with code FleetDeviceNotFound for an unknown id, a device of another company or one that is not listed.
// Each device carries EngineSeconds and, when an asset (Fleet > Administration) is linked to it, AssetId, AssetCode, AssetName ("year make model") and its branch OrgUnitId, OrgUnitName.
const base = APP_CONFIG.BASE_API_URL + 'fleet/devices';

const LIST_TAG = { type: 'FleetDevices', id: 'LIST' } as const;
const deviceTag = (deviceId: number) => ({ type: 'FleetDevices', id: deviceId }) as const;

export const fleetDevicesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // 200: every listed device with its report dates as stored and its latest diagnostic values. No polling: the page refetches on demand.
    getFleetDevices: builder.query<FleetDeviceDto[], void>({
      query: () => base,
      providesTags: [LIST_TAG],
    }),

    // 200: one device; 404 FleetDeviceNotFound. Not used by the Fleet Status page yet.
    getFleetDevice: builder.query<FleetDeviceDto, number>({
      query: (deviceId) => `${base}/${deviceId}`,
      providesTags: (_r, _e, deviceId) => [deviceTag(deviceId)],
    }),
  }),
});

export const { useGetFleetDevicesQuery, useGetFleetDeviceQuery } = fleetDevicesApi;

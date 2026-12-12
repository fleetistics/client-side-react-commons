// Wire types of POST /api/company/map-context (server spec: server-side-base-api-server/companyMapContext_spec.md).
//
// Derived from the generated OpenAPI models (`dataLayer/open-api`, refreshed with `pnpm generate:api:codegen`): the field
// names come from the schema, so a server-side rename fails the typecheck. The schema marks every property optional, so
// `Concrete<>` narrows back the ones the server always sends (see core/apiTypes.ts).
import type {
  CompanyMapContextDelta as GeneratedDelta,
  CompanyMapContextRequest,
  CompanyMapDeviceStateDto as GeneratedDeviceState,
  MapDeviceDto as GeneratedDevice,
  MapUserDto as GeneratedUser,
} from '@/client-side.Commons/dataLayer/open-api';
import type { Concrete } from '@/client-side.Commons/dataLayer/core/apiTypes';

/** Request body. Both fields are omitted for a full reload. `DbLastUpdate` is the previous answer's cursor (Unix ms); `MemberSetHash` is opaque: sent back unchanged. */
export type { CompanyMapContextRequest };

/** A member of the company, as the map needs them: no contact data, no government id image. A `StatusId` that is not Active removes the user from the map. */
export type MapUserDto = Omit<GeneratedUser, 'Id' | 'DisplayName' | 'StatusId'> & Concrete<GeneratedUser, 'Id' | 'DisplayName' | 'StatusId'>;

/** A fleet device of the company, or the phone of one of its users (`UserId` set). `Name` is optional: the client falls back to `SerialNumber`. */
export type MapDeviceDto = Omit<GeneratedDevice, 'Id' | 'SerialNumber' | 'StatusId'> & Concrete<GeneratedDevice, 'Id' | 'SerialNumber' | 'StatusId'>;

/** `Latitude` and `Longitude` are absent when `IsHidden`: the server never sends a private position. `LatestUpdate` is Unix seconds (UTC). */
export type CompanyMapDeviceStateDto = Omit<GeneratedDeviceState, 'GpsDeviceId' | 'LatestUpdate' | 'StatusId' | 'IsHidden'> &
  Concrete<GeneratedDeviceState, 'GpsDeviceId' | 'LatestUpdate' | 'StatusId' | 'IsHidden'>;

/** `DbLastUpdate` (Unix ms) is the cursor for the next request. `MemberIds` and `MemberSetHash` come together, only when the member set differs. */
export type CompanyMapContextDelta = Omit<GeneratedDelta, 'DbLastUpdate' | 'Users' | 'Devices' | 'DeviceMapStates'> &
  Concrete<GeneratedDelta, 'DbLastUpdate'> & {
    Users?: MapUserDto[];
    Devices?: MapDeviceDto[];
    DeviceMapStates?: CompanyMapDeviceStateDto[];
  };

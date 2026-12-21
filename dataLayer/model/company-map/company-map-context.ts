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
    // Weather alerts (v2, server plan S4), narrowed by hand from the server's CompanyMapContextDtos.cs / WeatherAlertDtos.cs until the OpenAPI models are regenerated.
    /** The active alerts that are new or changed (all active ones on a full reload), the same for every company. */
    WeatherAlerts?: WeatherAlertMapDto[];
    /** Alerts that ended or were cancelled; their vehicle stays go with them. */
    RemovedWeatherAlertIds?: number[];
    /** The company's vehicles inside active alerts (open stays); hidden vehicles never appear. */
    WeatherAlertDevices?: WeatherAlertDeviceMapDto[];
    /** Stays that closed, or are no longer shown. */
    RemovedWeatherAlertDeviceIds?: number[];
  };

/** The request also says whether alerts come along and whether marine ones do. Both omitted means yes. */
export type CompanyMapContextRequestWithAlerts = CompanyMapContextRequest & { IncludeWeatherAlerts?: boolean; IncludeMarine?: boolean };

/**
 * A light alert row; the description and instructions load on demand. Dates are Unix SECONDS (the server writes every DateTime as an integer count of seconds and
 * leaves a null out), never ISO strings: `new Date(x)` would read them as milliseconds. Convert with `unixMs` (weather-alerts.ts).
 */
export type WeatherAlertMapDto = {
  Id: number;
  ProviderId: number;
  /** The hazard (Tornado, Frost ...): WeatherAlertEventKind ids. */
  EventKindId: number;
  /** How serious the product is (Emergency, Warning, Watch, Advisory, Statement, Other): WeatherAlertLevel ids. */
  LevelId: number;
  /** CAP severity: 1 Extreme, 2 Severe, 3 Moderate, 4 Minor, 5 Unknown. */
  SeverityId: number;
  IsMarine: boolean;
  Headline?: string | null;
  AreaDescription?: string | null;
  EffectiveDate?: number;
  OnsetDate?: number;
  /** When it starts: coalesce(OnsetDate, EffectiveDate, FirstSentDate). An alert more than 5 minutes ahead of now is upcoming. */
  StartDate?: number;
  EndDate?: number;
  ExpirationDate?: number;
  IconLat?: number | null;
  IconLon?: number | null;
  BboxMinLon?: number | null;
  BboxMinLat?: number | null;
  BboxMaxLon?: number | null;
  BboxMaxLat?: number | null;
  /** Changes when the shape changes: the portal fetches the shape again. */
  AreaVersion: number;
  HasArea: boolean;
};

/**
 * One open stay of one of the company's vehicles in reach of an active alert: inside its area, or nearby (outside it, inside the alert's nearby zone). Inside and nearby are
 * the same row: a vehicle driving in keeps its `Id` and the row comes again with new values. The proximity fields are absent on an older server: a missing `ProximityId` means inside.
 */
export type WeatherAlertDeviceMapDto = {
  Id: number;
  WeatherAlertId: number;
  GpsDeviceId: number;
  /** When the vehicle was first found in reach (inside or nearby), Unix seconds. */
  EnteredDate: number;
  /** 1 inside, 2 nearby. */
  ProximityId?: number;
  /** When the vehicle was first found inside; null while it has only been nearby. */
  InsideEnteredDate?: number;
  /** While nearby: metres from the vehicle to the area, about 1 km accurate; null while inside. */
  DistanceM?: number | null;
  /** While nearby: the distance is falling. False while inside. */
  IsApproaching?: boolean;
};

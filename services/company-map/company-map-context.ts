import type {
  CompanyMapDeviceStateDto,
  MapDeviceDto,
  MapUserDto,
  WeatherAlertDeviceMapDto,
  WeatherAlertMapDto,
} from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';

/** One marker on the company map: a fleet device, or the phone of a user. Built from entities and the device's map state. */
export type CompanyMapItem = {
  /** The GPS device id. */
  Id: number;
  /** Set for a phone: the user it belongs to. */
  UserId?: number;
  Kind: 'user' | 'device';
  /** From the entities, never from the map state: the user's DisplayName for a phone, the device Name (else SerialNumber) for a fleet device. */
  Label: string;
  Latitude: number;
  Longitude: number;
  /** Degrees. Set only while the device is moving, so the map draws an arrow only then. */
  Heading?: number;
  Speed?: number;
  ActivityStatusId?: number;
  AssetTypeId?: number;
  TypeId?: number;
  /** The user's IconKeyOnMap, for a phone. */
  IconKey?: number;
  /**
   * `GpsDeviceWarning` bits for the alert badge (1 low battery, 2 engine fault, 4 no recent position); read them with
   * `mapIconAlertKindsOf`. Absent when there are none: the server omits the value then, and a state replaces the previous one whole.
   */
  WarningFlags?: number;
  /** Unix seconds (UTC) of the newest position. */
  LatestUpdate: number;
};

/** A member of the company for lists and search. */
export type CompanyMapUserItem = {
  User: MapUserDto;
  /** The user's phone, if it has a marker on the map. */
  DeviceId?: number;
};

export type CompanyMapStatus = 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';

/** Internal, mutable state of the company map context. Not exposed to components. */
export type CompanyMapContext = {
  /** The cursor of the last answer (Unix ms); 0 before the first one. */
  DbLastUpdate: number;
  /** Opaque: sent back unchanged with the next request. */
  MemberSetHash?: string;
  Users: Map<number, MapUserDto>;
  Devices: Map<number, MapDeviceDto>;
  /** Only states that should be drawn: hidden and invisible ones are removed. */
  States: Map<number, CompanyMapDeviceStateDto>;
  /** The active weather alerts, by id (v2). */
  WeatherAlerts: Map<number, WeatherAlertMapDto>;
  /** The company's vehicles' open stays in alerts, by stay id (v2). */
  WeatherAlertDevices: Map<number, WeatherAlertDeviceMapDto>;
};

export type CompanyMapChangeFlags = {
  items: boolean;
  users: boolean;
  /** Alerts or vehicle stays in alerts changed (v2). */
  alerts: boolean;
  /** The delta broke the protocol (a member list without its hash, or the reverse): the service asks for a full reload. */
  protocolError: boolean;
};

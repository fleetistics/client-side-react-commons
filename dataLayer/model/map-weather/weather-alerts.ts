// Alert shapes and details (server plan S5): GET /api/weather-alerts/areas, /{id}/area?v=, /{id}. Narrowed by hand from the plan until the server
// exists and the OpenAPI models can be generated; check the names against the real DTOs then.

/** One alert's outline: a GeoJSON feature with `id` and `areaVersion` only (styling is the client's). */
export type WeatherAlertAreaFeature = GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon, { id: number; areaVersion: number }>;
export type WeatherAlertAreas = GeoJSON.FeatureCollection<GeoJSON.Polygon | GeoJSON.MultiPolygon, { id: number; areaVersion: number }>;

/** A vehicle of the caller's company in an alert: current, or one that left in the last 24 hours (`LeftDate` set). */
export type WeatherAlertDetailsDevice = {
  Id?: number;
  GpsDeviceId: number;
  EnteredDate: string;
  LeftDate?: string | null;
  /** As on the map context stays; for a stay that has left they describe how it was at the end. A missing `ProximityId` means inside. */
  ProximityId?: number;
  InsideEnteredDate?: string | null;
  DistanceM?: number | null;
  IsApproaching?: boolean;
};

/** GET /api/weather-alerts/{id} (server WeatherAlertDetailsDto). Instructions are plural; French text comes with the Fr fields when the provider sent both. */
export type WeatherAlertDetails = {
  Id: number;
  ProviderId?: number;
  Sender?: string | null;
  EventKindId: number;
  LevelId: number;
  SeverityId: number;
  UrgencyId?: number;
  CertaintyId?: number;
  Urgency?: string | null;
  Certainty?: string | null;
  IsMarine: boolean;
  Headline?: string | null;
  Description?: string | null;
  Instructions?: string | null;
  HeadlineFr?: string | null;
  DescriptionFr?: string | null;
  InstructionsFr?: string | null;
  AreaDescription?: string | null;
  EffectiveDate?: string | null;
  OnsetDate?: string | null;
  EndDate?: string | null;
  ExpirationDate?: string | null;
  /** Set once the alert ended or was cancelled. */
  EndedDate?: string | null;
  AreaVersion: number;
  Devices: WeatherAlertDetailsDevice[];
};

/** GET /api/weather-alerts/refs: the names and colours the server holds (ETag, long cache). */
export type WeatherAlertRefs = {
  Kinds: { Id: number; Name: string; ToolTip?: string | null; MapIconKindId?: number | null }[];
  Levels: { Id: number; Name: string; Color: string }[];
  Severities: { Id: number; Name: string; Color?: string | null }[];
};

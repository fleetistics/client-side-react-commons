// Narrowed by hand from the DTOs of server-side-base-api-server/companyMapWeather_spec.md, section 4, until the server
// exists and `pnpm generate:api:codegen` can produce them (client spec companyMapWeather_client_spec.md, section 3).
// When the generated models arrive, rebuild these on top of them with Concrete<> (client rules 2.3) and keep the names.

/** What the values of a layer are; it fixes the unit the client converts from (server spec 4.1). */
export type MapWeatherQuantity =
  | 'temperature'
  | 'precipitation-amount'
  | 'precipitation-rate'
  | 'snow-depth'
  | 'wind-speed'
  | 'radar-reflectivity'
  | 'cloud-cover'
  | 'road-surface-temperature';

export type MapWeatherKind = 'field' | 'tiles' | 'vehicles';

/** A colour stop: the value in the base unit of the layer's quantity, and a CSS colour (alpha allowed). */
export type MapWeatherColorStop = [number, string];

export type MapWeatherLayer = {
  /** Stable id, e.g. "owm3.temperature"; the user's choice is stored by it. */
  Key: string;
  /** The dropdown label. */
  Name: string;
  Kind: MapWeatherKind;
  /** For display and logs only: the client draws by Kind, never by provider. */
  Provider: string;
  Attribution: string;
  Quantity: MapWeatherQuantity;
  ColorStops: MapWeatherColorStop[];
  /** Which view shows the layer: 'free' is radar only (v2, server S1). A server that does not send it is read as: tiles layers free, the rest pro. */
  Tier?: 'free' | 'pro';
  /** Default opacity, 0..1. */
  Opacity: number;
  Time: { StepSeconds: number; BackSeconds: number; AheadSeconds: number };
  /** Kind "field" only. */
  Field?: { Variable: 'scalar' | 'wind-speed' | 'wind-direction' };
  /** Kind "tiles" only. TileUrl has {time}, {z}, {x}, {y}. */
  Tiles?: { LatestUrl: string; TileUrl: string; TileSize: number; MinZoom: number; MaxZoom: number };
  /** Kind "vehicles" only. */
  Vehicles?: { Url: string; RefreshSeconds: number };
};

export type MapWeatherLayers = {
  Enabled: boolean;
  Layers: MapWeatherLayer[];
};

export type MapWeatherRoadAlert = {
  Event: string;
  /** 0 unknown, 1 green, 2 yellow, 3 orange, 4 red. */
  Level: number;
  Sender: string;
};

export type MapWeatherRoadItem = {
  DeviceId: number;
  /** Unix seconds of the provider's answer. */
  Time: number;
  /** The position that was asked about. */
  Latitude: number;
  Longitude: number;
  /** Provider value: 0 no report, 16 black ice warning, others passed on as they come. */
  RoadState: number;
  RoadTempC?: number | null;
  AirTempC?: number | null;
  PrecipitationMmH?: number | null;
  WindMs?: number | null;
  Alerts: MapWeatherRoadAlert[];
};

export type MapWeatherRoad = { Items: MapWeatherRoadItem[] };

/** What a field download leaves for RTK Query: only a key into the field cache, never the numbers (client spec section 4). */
export type MapWeatherFieldRef = { cacheId: string; time: number };

/** The latest radar frame: unix seconds, a multiple of 600. */
export type MapWeatherRadarLatest = { Time: number };

/**
 * v2 (server plan S2): the radar's observed frames and its model forecast. Unix seconds, multiples of StepSeconds (600). ForecastUntil is the newest forecast
 * frame that exists; the edge moves about 6 hours ahead. Without ForecastFrom/ForecastUntil there is no radar forecast.
 */
export type MapWeatherRadarFrames = {
  LatestObserved: number;
  ForecastFrom?: number | null;
  ForecastUntil?: number | null;
  StepSeconds: number;
};

/**
 * v2 (server plan S3): the forecast for one place, metric (°C, m/s, mm, mm/h, percent), trimmed from One Call. Narrowed by hand from the server's
 * MapWeatherForecastDtos.cs (read 18 Dec); values the provider did not send are absent. The client converts the units as it does for the layers.
 */
export type MapWeatherForecast = {
  Timezone: string;
  TimezoneOffsetSeconds: number;
  Time: number;
  Attribution: string;
  Current: MapWeatherForecastCurrent;
  /** The next 60 minutes; absent where the provider has no minute data. */
  Minutely?: { Time: number; PrecipitationMmH: number }[] | null;
  /** The next 48 hours. */
  Hourly: MapWeatherForecastHour[];
  /** The next 8 days. */
  Daily: MapWeatherForecastDay[];
};

export type MapWeatherForecastCurrent = {
  Time: number;
  TemperatureC?: number | null;
  FeelsLikeC?: number | null;
  HumidityPercent?: number | null;
  WindMs?: number | null;
  GustMs?: number | null;
  WindDirectionDeg?: number | null;
  CloudsPercent?: number | null;
  VisibilityM?: number | null;
  UvIndex?: number | null;
  /** OpenWeather condition id: 200 thunderstorm ... 800 clear ... 804 overcast. */
  ConditionId?: number | null;
  /** OpenWeather icon code such as "10d"; the last letter is day or night. Used for day/night only: the portal draws its own icons. */
  Icon?: string | null;
  Description?: string | null;
};

export type MapWeatherForecastHour = {
  Time: number;
  TemperatureC?: number | null;
  FeelsLikeC?: number | null;
  /** 0..1 */
  PrecipitationProbability?: number | null;
  RainMmH?: number | null;
  SnowMmH?: number | null;
  WindMs?: number | null;
  GustMs?: number | null;
  WindDirectionDeg?: number | null;
  CloudsPercent?: number | null;
  ConditionId?: number | null;
  Icon?: string | null;
  Description?: string | null;
};

export type MapWeatherForecastDay = {
  /** Noon local time of the day. */
  Time: number;
  MinC?: number | null;
  MaxC?: number | null;
  PrecipitationProbability?: number | null;
  RainMm?: number | null;
  SnowMm?: number | null;
  WindMs?: number | null;
  GustMs?: number | null;
  WindDirectionDeg?: number | null;
  Summary?: string | null;
  ConditionId?: number | null;
  Icon?: string | null;
};

/** Which place to ask the forecast for: a vehicle (the server reads its position), the company's stored place, or a point. Exactly one. */
export type MapWeatherForecastQuery = { deviceId: number } | { company: true } | { lat: number; lon: number };

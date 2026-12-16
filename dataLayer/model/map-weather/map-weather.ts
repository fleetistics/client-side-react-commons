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

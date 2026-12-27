// Saved places of Weather Pro (server plan companyMapWeatherPlaces_plan.md) and the geocoder's answer (server: Controllers/migration/Geocoding/Dto/GeocodingDtos.cs),
// narrowed by hand until the OpenAPI models are regenerated. Dates are Unix seconds, null properties are left out.

/** One saved place of the signed-in user in their company. No address text is stored: the name is the user's own. */
export type MapWeatherPlace = {
  Id: number;
  Name: string;
  Latitude: number;
  Longitude: number;
  /** The map zoom to restore; left out means "keep the current zoom". */
  Zoom?: number;
  CreatedDate?: number;
};

/** POST body: the company and the user come from the token, never from the body. */
export type MapWeatherPlaceCreate = { Name: string; Latitude: number; Longitude: number; Zoom?: number };

export type GeoAddress = {
  Label: string;
  Street?: string | null;
  Locality?: string | null;
  County?: string | null;
  State?: string | null;
  StateCode?: string | null;
  Country?: string | null;
  CountryCode?: string | null;
};

/** One result of GET /api/geocoding/search. */
export type GeoPlace = {
  Latitude: number;
  Longitude: number;
  /** House, Street, Locality, PostalCode, Region, Country or Other. */
  Precision: string;
  Name?: string | null;
  Address: GeoAddress;
  Provider?: string;
  Attribution?: string;
};

export type GeoSearch = { Places: GeoPlace[]; Limited?: string[] };

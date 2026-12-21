import type { GeoPlace, MapWeatherPlace, MapWeatherPlaceCreate } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather-places';
import { coordinatesText } from './coordinates';

/** The server's limits (companyMapWeatherPlaces_plan.md section 3): the form respects them so most 400s never happen; the server is still the authority. */
export const PLACE_NAME_MAX = 60;
export const PLACE_LIMIT = 20;
/** The zoom a picked place or saved place without its own zoom flies to (client plan section 3). Coordinates keep the current zoom. */
export const PLACE_ZOOM = 11;

/** Why the name cannot be saved, or undefined. The name is trimmed first. */
export function validatePlaceName(name: string): string | undefined {
  const t = name.trim();
  if (!t) return 'Enter a name for the place';
  if (t.length > PLACE_NAME_MAX) return `Use at most ${PLACE_NAME_MAX} characters`;
  return undefined;
}

/** A longitude read from the map centre can be beyond 180 when the world is repeated; the server wants -180..180. */
export const normalizeLongitude = (lon: number): number => Number((((((lon + 180) % 360) + 360) % 360) - 180).toFixed(6)) + 0;

const trim6 = (v: number): number => Number(v.toFixed(6)) + 0;

export type SavePoint = { lat: number; lon: number; zoom?: number; /** `selected`: the place that was picked; `centre`: the middle of the map. */ source: 'selected' | 'centre'; text: string };

/**
 * The point the Save place dialog saves and how it says so: the picked place if there is one, else the map centre. Nothing when neither is known
 * (the map has not told its centre yet), which keeps the button off.
 */
export function pointToSave(selected: { lat: number; lon: number; label?: string; zoom?: number } | undefined, centre: { lat: number; lon: number } | undefined, mapZoom?: number): SavePoint | undefined {
  if (selected) {
    return { lat: trim6(selected.lat), lon: normalizeLongitude(selected.lon), zoom: selected.zoom, source: 'selected', text: `The selected place${selected.label ? `: ${selected.label}` : ''} (${coordinatesText(selected.lat, selected.lon)})` };
  }
  if (!centre) return undefined;
  return { lat: trim6(centre.lat), lon: normalizeLongitude(centre.lon), zoom: mapZoom === undefined ? undefined : Number(mapZoom.toFixed(1)), source: 'centre', text: `The centre of the map (${coordinatesText(centre.lat, normalizeLongitude(centre.lon))})` };
}

/** The request body of Save place: the name trimmed, the zoom left out when there is none. */
export function placeCreateBody(name: string, point: Pick<SavePoint, 'lat' | 'lon' | 'zoom'>): MapWeatherPlaceCreate {
  const body: MapWeatherPlaceCreate = { Name: name.trim(), Latitude: point.lat, Longitude: point.lon };
  if (point.zoom !== undefined) body.Zoom = point.zoom;
  return body;
}

/** "Undo" after a delete is a new place with the same data; it gets a new id. */
export function placeUndoBody(place: MapWeatherPlace): MapWeatherPlaceCreate {
  return placeCreateBody(place.Name, { lat: place.Latitude, lon: place.Longitude, zoom: place.Zoom });
}

/** The short name a search result prefills the dialog with: its own name, else the first part of its address; at most 60 characters. */
export function defaultPlaceName(label: string | undefined): string {
  const t = (label ?? '').trim();
  if (t.length <= PLACE_NAME_MAX) return t;
  const cut = t.slice(0, PLACE_NAME_MAX);
  const space = cut.lastIndexOf(' ');
  return (space > 30 ? cut.slice(0, space) : cut).trimEnd();
}

/**
 * The inline error of the dialog for the server's answers (by `code`, then status). Anything else returns undefined and the caller shows the standard text
 * (`getErrorDisplayMessage`), so a 5xx keeps its support code.
 */
export function savePlaceErrorText(code: string | undefined, status: number | undefined): string | undefined {
  if (code === 'PlaceNameTaken') return 'You already have a place with this name';
  if (code === 'PlaceLimitReached') return `You can keep ${PLACE_LIMIT} places. Delete one first`;
  if (code === 'PlaceInvalid' || status === 400) return undefined;
  return undefined;
}

/** Which place of a search result: its own name, else the first part of its address label ("Orlando, FL, USA" gives "Orlando"). */
export function geoPlaceName(p: GeoPlace): string {
  const name = p.Name?.trim();
  if (name) return name;
  const a = p.Address;
  return a.Locality?.trim() || (a.Label ?? '').split(',')[0].trim() || coordinatesText(p.Latitude, p.Longitude);
}

/** The long label of a result: the address as the geocoder wrote it. */
export const geoPlaceLabel = (p: GeoPlace): string => (p.Address.Label ?? '').trim() || geoPlaceName(p);

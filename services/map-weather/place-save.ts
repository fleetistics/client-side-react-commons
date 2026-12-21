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

export type SaveChoice = 'selected' | 'centre';
export type SavePoint = { lat: number; lon: number; zoom?: number; /** `selected`: the place that was picked; `centre`: the middle of the map. */ source: SaveChoice; text: string };
/** The visible map, in degrees. */
export type MapView = { west: number; south: number; east: number; north: number };

/** The picked place as a point to save: its own zoom (a coordinates pick has none, so none is saved). */
export function selectedSavePoint(selected: { lat: number; lon: number; label?: string; zoom?: number }): SavePoint {
  return { lat: trim6(selected.lat), lon: normalizeLongitude(selected.lon), zoom: selected.zoom, source: 'selected', text: `The selected place${selected.label ? `: ${selected.label}` : ''} (${coordinatesText(selected.lat, selected.lon)})` };
}

/** The middle of the map as a point to save, with the zoom the map has now. */
export function centreSavePoint(centre: { lat: number; lon: number }, mapZoom?: number): SavePoint {
  const lon = normalizeLongitude(centre.lon);
  return { lat: trim6(centre.lat), lon, zoom: mapZoom === undefined ? undefined : Number(mapZoom.toFixed(1)), source: 'centre', text: `The map centre (${coordinatesText(centre.lat, lon)})` };
}

/** Degrees of longitude from `a` to `b`, the short way round the globe. */
const lonGap = (a: number, b: number): number => Math.abs(((b - a + 540) % 360) - 180);

/**
 * Which point the dialog starts on. The picked place stays selected after the user pans away from it, so it is the default only while the map is still about there:
 * the place is inside the visible map and within a quarter of the view (of its width east-west, of its height north-south) from the centre. Otherwise the centre is.
 * Without a known view, a place is trusted only when it is the centre's own neighbour (within 0.5 degree).
 */
export function defaultSaveChoice(selected: { lat: number; lon: number } | undefined, centre: { lat: number; lon: number }, view: MapView | undefined): SaveChoice {
  if (!selected) return 'centre';
  if (!view) return lonGap(centre.lon, selected.lon) <= 0.5 && Math.abs(centre.lat - selected.lat) <= 0.5 ? 'selected' : 'centre';
  const width = view.east >= view.west ? view.east - view.west : view.east - view.west + 360;
  const height = view.north - view.south;
  const inside = selected.lat >= view.south && selected.lat <= view.north && (lonGap(centre.lon, selected.lon) <= width / 2);
  const close = lonGap(centre.lon, selected.lon) <= width / 4 && Math.abs(centre.lat - selected.lat) <= height / 4;
  return inside && close ? 'selected' : 'centre';
}

/**
 * The name field when the choice changes: a name the user typed stays; otherwise the selected place prefills its short name and the map centre leaves it empty
 * (the user types one). `typed` is whether the user has edited the field.
 */
export function nameForChoice(choice: SaveChoice, suggestedName: string, typed: boolean, current: string): string {
  if (typed) return current;
  return choice === 'selected' ? suggestedName : '';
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

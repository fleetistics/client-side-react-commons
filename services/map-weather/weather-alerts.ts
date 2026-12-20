import type { WeatherAlertDeviceMapDto, WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import type { UnitSystem } from '@/client-side.Commons/migration/common/units/units';
import type { WeatherAlertRefs } from '@/client-side.Commons/dataLayer/model/map-weather/weather-alerts';
import type { ForecastSelection } from './forecast-selection';
import type { WeatherView } from './weather-view';

// Pure parts of the alerts (client plan v2, P5 and P6): what a level and a kind look like, what counts as a severe storm, which alerts a view draws,
// the order and the wording of the list. The ids are the server's seeded rows (db-model WeatherAlertLevel / WeatherAlertEventKind); the colours and names are
// a fallback until the server's references (S4) exist.

export const ALERT_LEVEL = { Emergency: 1, Warning: 2, Watch: 3, Advisory: 4, Statement: 5, Other: 6 } as const;
export const ALERT_KIND = { Tornado: 1, SevereThunderstorm: 2, Lightning: 3, Rain: 4, Flood: 5, WinterStorm: 6, Freeze: 7, Cold: 8, Heat: 9, Wind: 10, Fog: 11, Dust: 12, Smoke: 13, Fire: 14, Hurricane: 15, StormSurge: 16, Tsunami: 17, HighSurf: 18, Marine: 19, Avalanche: 20, CivilEmergency: 21, Test: 22, General: 23 } as const;

const LEVEL_NAME: Record<number, string> = { 1: 'Emergency', 2: 'Warning', 3: 'Watch', 4: 'Advisory', 5: 'Statement', 6: 'Alert' };
const LEVEL_COLOR: Record<number, string> = { 1: '#b71c1c', 2: '#e53935', 3: '#fb8c00', 4: '#fdd835', 5: '#29b6f6', 6: '#9e9e9e' };
const KIND_NAME: Record<number, string> = {
  1: 'Tornado', 2: 'Severe thunderstorm', 3: 'Lightning', 4: 'Heavy rain', 5: 'Flood', 6: 'Winter storm', 7: 'Freeze', 8: 'Extreme cold', 9: 'Heat', 10: 'High wind', 11: 'Fog', 12: 'Dust',
  13: 'Smoke', 14: 'Fire', 15: 'Hurricane', 16: 'Storm surge', 17: 'Tsunami', 18: 'High surf', 19: 'Marine', 20: 'Avalanche', 21: 'Civil emergency', 22: 'Test', 23: 'Weather alert',
};
/** Severe storm colour: the rings and the solid outline. */
export const STORM_COLOR = '#d50000';


// The server's references (GET /api/weather-alerts/refs) win over the tables above, which stay as the fallback while they load or when the call fails. Module state, set once by
// the hook that loads them (use-weather-alerts.ts); the helpers below read it, so their callers do not change.
let refs: WeatherAlertRefs | undefined;
export function setAlertRefs(next: WeatherAlertRefs | undefined): void {
  refs = next;
}

export const levelName = (levelId: number): string => refs?.Levels.find((l) => l.Id === levelId)?.Name ?? LEVEL_NAME[levelId] ?? 'Alert';
export const levelColor = (levelId: number): string => refs?.Levels.find((l) => l.Id === levelId)?.Color ?? LEVEL_COLOR[levelId] ?? LEVEL_COLOR[6];
export const kindName = (kindId: number): string => refs?.Kinds.find((k) => k.Id === kindId)?.Name ?? KIND_NAME[kindId] ?? 'Weather alert';
/** "Tornado warning", or "Heat advisory"; the level word is left off when the kind already says it. */
export const alertTitle = (a: Pick<WeatherAlertMapDto, 'EventKindId' | 'LevelId'>): string => `${kindName(a.EventKindId)} ${levelName(a.LevelId).toLowerCase()}`;

const STORM_KINDS: readonly number[] = [ALERT_KIND.Tornado, ALERT_KIND.SevereThunderstorm];
/** A severe storm: a tornado or severe thunderstorm product at warning level or above. Watches and advisories are not (they mean "may happen"). */
export const isSevereStorm = (a: Pick<WeatherAlertMapDto, 'EventKindId' | 'LevelId'>): boolean =>
  STORM_KINDS.includes(a.EventKindId) && (a.LevelId === ALERT_LEVEL.Emergency || a.LevelId === ALERT_LEVEL.Warning);

/** Colour of an alert's outline and marker: storms red, the rest by level. */
export const alertColor = (a: Pick<WeatherAlertMapDto, 'EventKindId' | 'LevelId'>): string => (isSevereStorm(a) ? STORM_COLOR : levelColor(a.LevelId));

/** How a vehicle relates to an alert (server WeatherAlertProximity). */
export const PROXIMITY = { Inside: 1, Nearby: 2 } as const;
type Stayish = { ProximityId?: number | null; DistanceM?: number | null; IsApproaching?: boolean };
/** Nearby: outside the area, inside the alert's nearby zone. A stay without a proximity (an older server) is inside. */
export const isNearby = (s: Pick<Stayish, 'ProximityId'>): boolean => s.ProximityId === PROXIMITY.Nearby;
export const isInside = (s: Pick<Stayish, 'ProximityId'>): boolean => !isNearby(s);

/** "7 km away", "less than 1 km away" (miles for Standard). The server's distance is about 1 km accurate, so it is rounded to whole units. */
export function distanceAwayText(distanceM: number | null | undefined, system: UnitSystem): string {
  if (distanceM == null) return 'nearby';
  const metric = system === 'Metric';
  const value = metric ? distanceM / 1000 : distanceM / 1609.344;
  const unit = metric ? 'km' : 'mi';
  return value < 1 ? `less than 1 ${unit} away` : `${Math.round(value)} ${unit} away`;
}

/** What a nearby vehicle's chip, card line and details row say: "7 km away", plus " · approaching" while the distance is falling. Inside: "inside". */
export function proximityText(s: Stayish, system: UnitSystem): string {
  if (!isNearby(s)) return 'inside';
  return `${distanceAwayText(s.DistanceM, system)}${s.IsApproaching ? ' · approaching' : ''}`;
}

/** Inside stays first, then nearby ones, nearest first (no distance last). `label` breaks ties. */
export function orderStays<T extends Stayish>(stays: readonly T[], label: (s: T) => string): T[] {
  return [...stays].sort((a, b) => Number(isNearby(a)) - Number(isNearby(b)) || (a.DistanceM ?? Infinity) - (b.DistanceM ?? Infinity) || label(a).localeCompare(label(b)));
}

/** "3 inside, 2 nearby"; a part with none is left out. Empty when there are none. */
export function stayCountText(stays: readonly Stayish[]): string {
  const near = stays.filter(isNearby).length;
  const inside = stays.length - near;
  return [inside && `${inside} inside`, near && `${near} nearby`].filter(Boolean).join(', ');
}

/** The stays by alert id. */
export function staysByAlert<T extends { WeatherAlertId: number }>(stays: readonly T[]): Map<number, T[]> {
  const out = new Map<number, T[]>();
  for (const s of stays) {
    const list = out.get(s.WeatherAlertId);
    if (list) list.push(s);
    else out.set(s.WeatherAlertId, [s]);
  }
  return out;
}

/**
 * The vehicles that get a ring: `inside` are in a severe storm's area (a thick pulsing red ring), `nearby` are only near one (a thinner, steady orange ring; the
 * server's nearby zone is the 40 km rule). A vehicle inside any storm is not also listed as nearby.
 */
export function stormRingDevices(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[]): { inside: number[]; nearby: number[] } {
  const storms = new Set(alerts.filter(isSevereStorm).map((a) => a.Id));
  const inStorm = stays.filter((s) => storms.has(s.WeatherAlertId));
  const inside = new Set(inStorm.filter(isInside).map((s) => s.GpsDeviceId));
  const nearby = new Set(inStorm.filter(isNearby).map((s) => s.GpsDeviceId).filter((id) => !inside.has(id)));
  const asc = (a: number, b: number) => a - b;
  return { inside: [...inside].sort(asc), nearby: [...nearby].sort(asc) };
}

export type AlertScope = { view: WeatherView; selection: ForecastSelection | undefined; alertsOn: boolean; marineOn: boolean };

/**
 * The alerts a view shows in the list and draws. Pro: every active alert (marine ones only while the switch is on). Free: only those that touch the picked
 * vehicle. With the Alerts chip off nothing is drawn, but the caller still takes `stormDeviceIds` for the rings.
 */
export function visibleAlerts(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], scope: AlertScope): WeatherAlertMapDto[] {
  const marineOk = (a: WeatherAlertMapDto) => scope.marineOn || !a.IsMarine;
  if (scope.view === 'free') {
    const sel = scope.selection;
    if (sel?.kind !== 'device') return [];
    const mine = new Set(stays.filter((s) => s.GpsDeviceId === sel.id).map((s) => s.WeatherAlertId));
    return alerts.filter((a) => mine.has(a.Id) && marineOk(a));
  }
  return alerts.filter(marineOk);
}

/** Storm rows first, then by level (emergency first), then the soonest end, then id. */
export function sortAlerts(alerts: readonly WeatherAlertMapDto[]): WeatherAlertMapDto[] {
  const end = (a: WeatherAlertMapDto) => (a.EndDate ?? a.ExpirationDate ? Date.parse((a.EndDate ?? a.ExpirationDate) as string) : Number.MAX_SAFE_INTEGER);
  return [...alerts].sort((a, b) => Number(isSevereStorm(b)) - Number(isSevereStorm(a)) || a.LevelId - b.LevelId || end(a) - end(b) || a.Id - b.Id);
}

const dayTime = (iso: string, timeZone?: string) =>
  new Date(iso).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: timeZone || undefined });

/** "In effect · until Fri 6:00 PM", or "Starts Fri 2:00 PM · until Fri 9:00 PM". */
export function alertTimeText(a: Pick<WeatherAlertMapDto, 'EffectiveDate' | 'OnsetDate' | 'EndDate' | 'ExpirationDate'>, nowMs: number, timeZone?: string): string {
  const start = a.OnsetDate ?? a.EffectiveDate;
  const end = a.EndDate ?? a.ExpirationDate;
  const parts: string[] = [];
  parts.push(start && Date.parse(start) > nowMs ? `Starts ${dayTime(start, timeZone)}` : 'In effect');
  if (end) parts.push(`until ${dayTime(end, timeZone)}`);
  return parts.join(' · ');
}

/** The Pro alert list shows the alerts that reach the company's vehicles, or all of them; a country can have thousands, so the list is paged. */
export type AlertListScope = 'mine' | 'all';
export const ALERT_PAGE_SIZE = 50;

/**
 * The rows of the alert list. `mine` keeps the alerts that have a stay of a vehicle in `vehicleIds` (the vehicles the map shows); `all` keeps every alert with
 * those first, so the thousands of the rest come after what matters. Order inside each group is the caller's (sortAlerts). `mineCount` is for the switch label.
 */
export function alertListRows(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], vehicleIds: ReadonlySet<number>, scope: AlertListScope): { rows: WeatherAlertMapDto[]; mineCount: number } {
  const touched = new Set(stays.filter((s) => vehicleIds.has(s.GpsDeviceId)).map((s) => s.WeatherAlertId));
  const mine = alerts.filter((a) => touched.has(a.Id));
  if (scope === 'mine') return { rows: mine, mineCount: mine.length };
  return { rows: [...mine, ...alerts.filter((a) => !touched.has(a.Id))], mineCount: mine.length };
}

/** How many rows to render: whole pages, and at least up to the selected alert so a pick made on the map is never hidden. */
export function alertRowLimit(pages: number, rows: readonly WeatherAlertMapDto[], selectedId: number | undefined): number {
  const base = Math.max(1, pages) * ALERT_PAGE_SIZE;
  const at = selectedId === undefined ? -1 : rows.findIndex((a) => a.Id === selectedId);
  return Math.max(base, at + 1);
}

export const MAX_VEHICLE_CHIPS = 8;

/** The chips of a storm row: the first 8 of an already ordered list, then how many more. */
export function vehicleChips<T>(ordered: readonly T[]): { shown: T[]; more: number } {
  return { shown: ordered.slice(0, MAX_VEHICLE_CHIPS), more: Math.max(0, ordered.length - MAX_VEHICLE_CHIPS) };
}

/** The alerts whose shape the client needs: ids and versions the context reports, to know when to fetch `areas` again. */
export const areasKey = (alerts: readonly WeatherAlertMapDto[]): string => alerts.filter((a) => a.HasArea).map((a) => `${a.Id}:${a.AreaVersion}`).sort().join(',');

export type CardAlertLine = { alertId: number; text: string; color: string; storm: boolean; nearby: boolean };

/**
 * The lines on a vehicle's card (client plan v2, P7): "Inside tornado warning" for each active alert the vehicle is in, and "Near tornado warning · 7 km away · approaching" for
 * each it is only near. Storms first, then inside before nearby.
 */
export function cardAlertLines(deviceId: number, alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], system: UnitSystem = 'Standard'): CardAlertLine[] {
  const mine = new Map(stays.filter((s) => s.GpsDeviceId === deviceId).map((s) => [s.WeatherAlertId, s]));
  const lines = sortAlerts(alerts.filter((a) => mine.has(a.Id))).map((a) => {
    const stay = mine.get(a.Id)!;
    const near = isNearby(stay);
    const title = alertTitle(a).toLowerCase();
    return { alertId: a.Id, text: near ? `Near ${title} · ${proximityText(stay, system)}` : `Inside ${title}`, color: alertColor(a), storm: isSevereStorm(a), nearby: near };
  });
  // sortAlerts is stable, so storms stay first; inside before nearby within each of the two groups.
  return [...lines.filter((l) => l.storm), ...lines.filter((l) => !l.storm)].sort((a, b) => Number(b.storm) - Number(a.storm) || Number(a.nearby) - Number(b.nearby));
}

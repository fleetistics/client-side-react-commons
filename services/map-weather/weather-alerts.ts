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
export function stormRingDevices(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], nowMs: number): { inside: number[]; nearby: number[] } {
  // An upcoming storm has not started: no ring yet.
  const storms = new Set(alerts.filter((a) => isSevereStorm(a) && !isUpcoming(a, nowMs)).map((a) => a.Id));
  const inStorm = stays.filter((s) => storms.has(s.WeatherAlertId));
  const inside = new Set(inStorm.filter(isInside).map((s) => s.GpsDeviceId));
  const nearby = new Set(inStorm.filter(isNearby).map((s) => s.GpsDeviceId).filter((id) => !inside.has(id)));
  const asc = (a: number, b: number) => a - b;
  return { inside: [...inside].sort(asc), nearby: [...nearby].sort(asc) };
}

export type AlertScope = { view: WeatherView; selection: ForecastSelection | undefined; alertsOn: boolean; marineOn: boolean; nowMs: number };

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
    return alerts.filter((a) => mine.has(a.Id) && marineOk(a) && !isUpcoming(a, scope.nowMs));
  }
  return alerts.filter(marineOk);
}

/** Storm rows first, then by level (emergency first), then the soonest end, then id. */
export function sortAlerts(alerts: readonly WeatherAlertMapDto[]): WeatherAlertMapDto[] {
  const end = (a: WeatherAlertMapDto) => unixMs(a.EndDate ?? a.ExpirationDate) ?? Number.MAX_SAFE_INTEGER;
  return [...alerts].sort((a, b) => Number(isSevereStorm(b)) - Number(isSevereStorm(a)) || a.LevelId - b.LevelId || end(a) - end(b) || a.Id - b.Id);
}

/** The server's dates are Unix seconds (a null is left out). The one place that turns them into the milliseconds `Date` wants. */
export const unixMs = (sec: number | null | undefined): number | undefined => (typeof sec === 'number' && Number.isFinite(sec) ? sec * 1000 : undefined);

const dayTime = (sec: number, timeZone?: string) =>
  new Date(sec * 1000).toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: timeZone || undefined });

/** "11:30 AM" for a stay's LeftDate (Unix seconds). */
export const clockTimeText = (sec: number, timeZone?: string): string => new Date(sec * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: timeZone || undefined });

/** When an alert starts (Unix seconds): the server's StartDate, else onset, else effective. */
export const alertStartSec = (a: Pick<WeatherAlertMapDto, 'StartDate' | 'OnsetDate' | 'EffectiveDate'>): number | undefined => a.StartDate ?? a.OnsetDate ?? a.EffectiveDate;

/** An alert starting more than this after now is upcoming. */
export const UPCOMING_LEAD_MS = 5 * 60_000;
/** Upcoming: starts more than 5 minutes ahead of `nowMs`. The caller re-evaluates every minute, so an alert that has started appears without a server push. */
export const isUpcoming = (a: Pick<WeatherAlertMapDto, 'StartDate' | 'OnsetDate' | 'EffectiveDate'>, nowMs: number): boolean => {
  const start = unixMs(alertStartSec(a));
  return start !== undefined && start > nowMs + UPCOMING_LEAD_MS;
};

/** "In effect · until Fri 6:00 PM", or "Starts Fri 2:00 PM · until Fri 9:00 PM". */
export function alertTimeText(a: Pick<WeatherAlertMapDto, 'StartDate' | 'EffectiveDate' | 'OnsetDate' | 'EndDate' | 'ExpirationDate'>, nowMs: number, timeZone?: string): string {
  const start = alertStartSec(a);
  const end = a.EndDate ?? a.ExpirationDate;
  const parts: string[] = [];
  parts.push(start !== undefined && start * 1000 > nowMs ? `Starts ${dayTime(start, timeZone)}` : 'In effect');
  if (end) parts.push(`until ${dayTime(end, timeZone)}`);
  return parts.join(' · ');
}

export const ALERT_PAGE_SIZE = 50;

/** The level chips of the Pro list and of what the Alerts chip draws. Warning covers Emergency too. Warning and Watch are on by default. */
export const ALERT_LEVEL_CHIPS = [
  { key: 'warning', label: 'Warning', levels: [ALERT_LEVEL.Emergency, ALERT_LEVEL.Warning] },
  { key: 'watch', label: 'Watch', levels: [ALERT_LEVEL.Watch] },
  { key: 'advisory', label: 'Advisory', levels: [ALERT_LEVEL.Advisory] },
  { key: 'statement', label: 'Statement', levels: [ALERT_LEVEL.Statement] },
  { key: 'other', label: 'Other', levels: [ALERT_LEVEL.Other] },
] as const;
export type AlertLevelChipKey = (typeof ALERT_LEVEL_CHIPS)[number]['key'];
export const DEFAULT_LEVEL_CHIPS: readonly AlertLevelChipKey[] = ['warning', 'watch'];

/** Does the alert's level belong to one of the chosen chips? An unknown level id counts as Other. */
export function levelChipOn(levelId: number, chips: ReadonlySet<string>): boolean {
  const chip = ALERT_LEVEL_CHIPS.find((c) => (c.levels as readonly number[]).includes(levelId)) ?? ALERT_LEVEL_CHIPS[ALERT_LEVEL_CHIPS.length - 1];
  return chips.has(chip.key);
}

/** The ids of the alerts that have at least one open stay (inside or nearby) of the company. */
const alertsWithStays = (stays: readonly WeatherAlertDeviceMapDto[]): Set<number> => new Set(stays.map((s) => s.WeatherAlertId));

/** "My fleet": the alerts with at least one inside or nearby stay of the company, not upcoming. Order is the caller's (sortAlerts). */
export function fleetAlerts(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], nowMs: number): WeatherAlertMapDto[] {
  const touched = alertsWithStays(stays);
  return alerts.filter((a) => touched.has(a.Id) && !isUpcoming(a, nowMs));
}

export type Viewport = { west: number; south: number; east: number; north: number };

/** Does the alert touch the viewport? Its bounding box when it has one, else its marker point; an alert with neither is not on the map. */
export function alertInViewport(a: WeatherAlertMapDto, v: Viewport): boolean {
  if (a.BboxMinLon != null && a.BboxMinLat != null && a.BboxMaxLon != null && a.BboxMaxLat != null) {
    return a.BboxMaxLon >= v.west && a.BboxMinLon <= v.east && a.BboxMaxLat >= v.south && a.BboxMinLat <= v.north;
  }
  if (a.IconLon != null && a.IconLat != null) return a.IconLon >= v.west && a.IconLon <= v.east && a.IconLat >= v.south && a.IconLat <= v.north;
  return false;
}

export type MapTabFilter = { viewport: Viewport | undefined; chips: ReadonlySet<string>; upcomingOn: boolean; nowMs: number };

/**
 * "On this map": the alerts in the viewport whose level chip is on. Upcoming ones are left out unless the Upcoming chip is on, and then they follow the same
 * level chips. Without a viewport yet nothing is listed.
 */
export function mapTabAlerts(alerts: readonly WeatherAlertMapDto[], f: MapTabFilter): WeatherAlertMapDto[] {
  const { viewport } = f;
  if (!viewport) return [];
  return alerts.filter((a) => levelChipOn(a.LevelId, f.chips) && (f.upcomingOn || !isUpcoming(a, f.nowMs)) && alertInViewport(a, viewport));
}

/**
 * What the Alerts chip draws on the Pro map: every alert whose level chip is on, plus every alert that has a stay of the company (whatever the chips say), never an
 * upcoming one unless the Upcoming chip is on (then it follows the level chips). The input is already marine-filtered.
 */
export function drawableAlerts(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], chips: ReadonlySet<string>, upcomingOn: boolean, nowMs: number): WeatherAlertMapDto[] {
  const touched = alertsWithStays(stays);
  return alerts.filter((a) => {
    if (isUpcoming(a, nowMs)) return upcomingOn && levelChipOn(a.LevelId, chips);
    return touched.has(a.Id) || levelChipOn(a.LevelId, chips);
  });
}

export type AlertGroup = { key: string; title: string; level: number; storm: boolean; alerts: WeatherAlertMapDto[] };

/** Groups by event kind and level: one row "Winter storm warning · 214 areas". Storm groups first, then level (emergency first), then the larger group. Areas are sorted by name. */
export function groupAlerts(alerts: readonly WeatherAlertMapDto[]): AlertGroup[] {
  const groups = new Map<string, AlertGroup>();
  for (const a of alerts) {
    const key = `${a.EventKindId}:${a.LevelId}`;
    const g = groups.get(key);
    if (g) g.alerts.push(a);
    else groups.set(key, { key, title: alertTitle(a), level: a.LevelId, storm: isSevereStorm(a), alerts: [a] });
  }
  const name = (a: WeatherAlertMapDto) => a.AreaDescription ?? a.Headline ?? '';
  for (const g of groups.values()) g.alerts.sort((x, y) => name(x).localeCompare(name(y)) || x.Id - y.Id);
  return [...groups.values()].sort((a, b) => Number(b.storm) - Number(a.storm) || a.level - b.level || b.alerts.length - a.alerts.length || a.title.localeCompare(b.title));
}

/** "214 areas", "1 area". */
export const areaCountText = (n: number): string => `${n} ${n === 1 ? 'area' : 'areas'}`;

/** The tooltip of the "Alert data may be outdated" notice. */
export function staleReasonsText(reasons: readonly string[]): string {
  const text: Record<string, string> = { LifecycleStale: 'Ended and expired alerts have not been checked recently.', OpenWeatherInboxStale: 'No new alerts have arrived from OpenWeather recently.' };
  return reasons.map((r) => text[r] ?? r).join(' ');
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

export type CardAlertLine = { alertId: number; text: string; color: string; storm: boolean; nearby: boolean; eventKindId: number; levelId: number };

/**
 * The lines on a vehicle's card (client plan v2, P7): "Inside tornado warning" for each active alert the vehicle is in, and "Near tornado warning · 7 km away · approaching" for
 * each it is only near. Storms first, then inside before nearby.
 */
export function cardAlertLines(deviceId: number, alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], system: UnitSystem = 'Standard', nowMs: number = Date.now()): CardAlertLine[] {
  const mine = new Map(stays.filter((s) => s.GpsDeviceId === deviceId).map((s) => [s.WeatherAlertId, s]));
  // An upcoming alert has not started: the vehicle is not "inside" or "near" it yet.
  const lines = sortAlerts(alerts.filter((a) => mine.has(a.Id) && !isUpcoming(a, nowMs))).map((a) => {
    const stay = mine.get(a.Id)!;
    const near = isNearby(stay);
    const title = alertTitle(a).toLowerCase();
    return { alertId: a.Id, text: near ? `Near ${title} · ${proximityText(stay, system)}` : `Inside ${title}`, color: alertColor(a), storm: isSevereStorm(a), nearby: near, eventKindId: a.EventKindId, levelId: a.LevelId };
  });
  // sortAlerts is stable, so storms stay first; inside before nearby within each of the two groups.
  return [...lines.filter((l) => l.storm), ...lines.filter((l) => !l.storm)].sort((a, b) => Number(b.storm) - Number(a.storm) || Number(a.nearby) - Number(b.nearby));
}

/** At most this many alerts without a stay of the company get an icon marker in one view (the rest keep the round marker). */
export const ICON_MARKER_CAP = 500;

/**
 * Which of the DRAWN alerts get an icon marker (icon plan section 3.3). The level chips decide what is drawn at all; this decides how: the others of the drawn alerts
 * keep the round marker in the level colour, so a chip that is on never loses its markers.
 *   1. An alert with a stay of the company (inside or nearby) always, at any level.
 *   2. Otherwise any level (the chips already limited what is drawn), only when its marker point is inside the viewport (all of them while the viewport is not known), by
 *      level (Emergency first) and then start, and no more than the cap together with those of rule 1 in view: a crowded map keeps its stay alerts and the most serious of
 *      the rest, so the lower levels are the ones that stay round when the cap is hit.
 *   3. A Test alert gets no icon marker unless it has a stay.
 * An upcoming alert follows the same rules (it is only drawn when its chip is on) and is dimmed by the layer, not here.
 */
export function iconMarkerIds(drawn: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[], viewport: Viewport | undefined, cap: number = ICON_MARKER_CAP): Set<number> {
  const touched = alertsWithStays(stays);
  const inView = (a: WeatherAlertMapDto): boolean => {
    if (!viewport) return true;
    const at = a.IconLon != null && a.IconLat != null ? [a.IconLon, a.IconLat] : a.BboxMinLon != null && a.BboxMaxLon != null && a.BboxMinLat != null && a.BboxMaxLat != null ? [(a.BboxMinLon + a.BboxMaxLon) / 2, (a.BboxMinLat + a.BboxMaxLat) / 2] : undefined;
    return !!at && at[0] >= viewport.west && at[0] <= viewport.east && at[1] >= viewport.south && at[1] <= viewport.north;
  };
  const ids = new Set<number>();
  let used = 0;
  for (const a of drawn) {
    if (touched.has(a.Id)) {
      ids.add(a.Id);
      if (inView(a)) used++;
    }
  }
  const rest = drawn
    .filter((a) => !touched.has(a.Id) && a.EventKindId !== ALERT_KIND.Test && inView(a))
    .sort((a, b) => a.LevelId - b.LevelId || (alertStartSec(a) ?? 0) - (alertStartSec(b) ?? 0) || a.Id - b.Id);
  for (const a of rest.slice(0, Math.max(0, cap - used))) ids.add(a.Id);
  return ids;
}

export type AlertLegendRow = { levelId: number; name: string; color: string };

/**
 * The legend of the drawn alerts: one row per LEVEL present (the outline colour and the level name, never one per kind), in level order, and whether a "Starts later"
 * row is needed for upcoming ones.
 */
export function alertLegend(drawn: readonly WeatherAlertMapDto[], nowMs: number): { rows: AlertLegendRow[]; startsLater: boolean } {
  const levels = new Set<number>();
  let startsLater = false;
  for (const a of drawn) {
    if (isUpcoming(a, nowMs)) startsLater = true;
    else levels.add(a.LevelId);
  }
  return { rows: [...levels].sort((a, b) => a - b).map((id) => ({ levelId: id, name: levelName(id), color: levelColor(id) })), startsLater };
}

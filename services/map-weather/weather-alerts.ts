import type { WeatherAlertDeviceMapDto, WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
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

/** The stays by alert id. */
export function staysByAlert(stays: readonly WeatherAlertDeviceMapDto[]): Map<number, WeatherAlertDeviceMapDto[]> {
  const out = new Map<number, WeatherAlertDeviceMapDto[]>();
  for (const s of stays) {
    const list = out.get(s.WeatherAlertId);
    if (list) list.push(s);
    else out.set(s.WeatherAlertId, [s]);
  }
  return out;
}

/** The vehicles (device ids) that are inside a severe storm: the ones that get a red ring. */
export function stormDeviceIds(alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[]): number[] {
  const storms = new Set(alerts.filter(isSevereStorm).map((a) => a.Id));
  return [...new Set(stays.filter((s) => storms.has(s.WeatherAlertId)).map((s) => s.GpsDeviceId))].sort((a, b) => a - b);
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

export const MAX_VEHICLE_CHIPS = 8;

/** The chips of a storm row: up to 8 labels, then how many more. */
export function vehicleChips(labels: readonly string[]): { shown: string[]; more: number } {
  const sorted = [...labels].sort((a, b) => a.localeCompare(b));
  return { shown: sorted.slice(0, MAX_VEHICLE_CHIPS), more: Math.max(0, sorted.length - MAX_VEHICLE_CHIPS) };
}

/** The alerts whose shape the client needs: ids and versions the context reports, to know when to fetch `areas` again. */
export const areasKey = (alerts: readonly WeatherAlertMapDto[]): string => alerts.filter((a) => a.HasArea).map((a) => `${a.Id}:${a.AreaVersion}`).sort().join(',');

export type CardAlertLine = { alertId: number; text: string; color: string; storm: boolean };

/**
 * The lines on a vehicle's card (client plan v2, P7): "Inside tornado warning" for each active alert the vehicle is in, storms first. The stays carry no distance until the
 * feeder sends "near" rows (the 40 km rule); then "7 km from …" goes here.
 */
export function cardAlertLines(deviceId: number, alerts: readonly WeatherAlertMapDto[], stays: readonly WeatherAlertDeviceMapDto[]): CardAlertLine[] {
  const mine = new Set(stays.filter((s) => s.GpsDeviceId === deviceId).map((s) => s.WeatherAlertId));
  return sortAlerts(alerts.filter((a) => mine.has(a.Id))).map((a) => ({ alertId: a.Id, text: `Inside ${alertTitle(a).toLowerCase()}`, color: alertColor(a), storm: isSevereStorm(a) }));
}

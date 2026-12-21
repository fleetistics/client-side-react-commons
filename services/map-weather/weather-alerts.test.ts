import type { WeatherAlertDeviceMapDto, WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import { setAlertRefs, kindName, levelColor, levelName, cardAlertLines, alertColor, alertTimeText, alertTitle, areasKey, ALERT_KIND, ALERT_LEVEL, isSevereStorm, sortAlerts, STORM_COLOR, stormRingDevices, vehicleChips, distanceAwayText, isNearby, orderStays, proximityText, stayCountText, visibleAlerts, alertRowLimit, ALERT_PAGE_SIZE, unixMs, clockTimeText, alertStartSec, isUpcoming, fleetAlerts, alertInViewport, mapTabAlerts, drawableAlerts, levelChipOn, groupAlerts, areaCountText, staleReasonsText, DEFAULT_LEVEL_CHIPS, iconMarkerIds, alertLegend, ICON_MARKER_CAP } from './weather-alerts';

/** The server writes dates as Unix seconds. */
const sec = (iso: string): number => Date.parse(iso) / 1000;

const alert = (Id: number, extra: Partial<WeatherAlertMapDto> = {}): WeatherAlertMapDto => ({ Id, ProviderId: 1, EventKindId: ALERT_KIND.Heat, LevelId: ALERT_LEVEL.Advisory, SeverityId: 3, IsMarine: false, AreaVersion: 1, HasArea: true, ...extra });
const stay = (Id: number, WeatherAlertId: number, GpsDeviceId: number): WeatherAlertDeviceMapDto => ({ Id, WeatherAlertId, GpsDeviceId, EnteredDate: sec('2026-12-18T10:00:00Z') });
const near = (Id: number, WeatherAlertId: number, GpsDeviceId: number, DistanceM: number | null, IsApproaching = false): WeatherAlertDeviceMapDto => ({ ...stay(Id, WeatherAlertId, GpsDeviceId), ProximityId: 2, InsideEnteredDate: undefined, DistanceM, IsApproaching });

describe('severe storm', () => {
  it('is a tornado or severe thunderstorm at warning level or above', () => {
    expect(isSevereStorm({ EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning })).toBe(true);
    expect(isSevereStorm({ EventKindId: ALERT_KIND.SevereThunderstorm, LevelId: ALERT_LEVEL.Emergency })).toBe(true);
    expect(isSevereStorm({ EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Watch })).toBe(false);
    expect(isSevereStorm({ EventKindId: ALERT_KIND.Heat, LevelId: ALERT_LEVEL.Warning })).toBe(false);
  });
  it('is red, other alerts take their level colour', () => {
    expect(alertColor({ EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning })).toBe(STORM_COLOR);
    expect(alertColor({ EventKindId: ALERT_KIND.Heat, LevelId: ALERT_LEVEL.Advisory })).not.toBe(STORM_COLOR);
  });
  it('rings the vehicles inside storms only, once each', () => {
    const alerts = [alert(1, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning }), alert(2), alert(3, { EventKindId: ALERT_KIND.SevereThunderstorm, LevelId: ALERT_LEVEL.Warning })];
    expect(stormRingDevices(alerts, [stay(1, 1, 30), stay(2, 2, 20), stay(3, 3, 30), stay(4, 3, 10)])).toEqual({ inside: [10, 30], nearby: [] });
  });
  it('the title joins kind and level', () => {
    expect(alertTitle({ EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning })).toBe('Tornado warning');
  });
});

describe('visibleAlerts', () => {
  const alerts = [alert(1), alert(2, { IsMarine: true }), alert(3)];
  const stays = [stay(1, 1, 10), stay(2, 2, 10), stay(3, 3, 11)];
  const pro = { view: 'pro' as const, selection: { kind: 'all' as const }, alertsOn: true, marineOn: true };
  it('Pro shows everything, and hides marine when the switch is off', () => {
    expect(visibleAlerts(alerts, stays, pro).map((a) => a.Id)).toEqual([1, 2, 3]);
    expect(visibleAlerts(alerts, stays, { ...pro, marineOn: false }).map((a) => a.Id)).toEqual([1, 3]);
  });
  it('Free shows only the alerts that touch the picked vehicle', () => {
    expect(visibleAlerts(alerts, stays, { ...pro, view: 'free', selection: { kind: 'device', id: 10 } }).map((a) => a.Id)).toEqual([1, 2]);
    expect(visibleAlerts(alerts, stays, { ...pro, view: 'free', selection: { kind: 'device', id: 99 } })).toEqual([]);
    expect(visibleAlerts(alerts, stays, { ...pro, view: 'free', selection: undefined })).toEqual([]);
  });
});

describe('sortAlerts', () => {
  it('storms first, then level, then the soonest end, then id', () => {
    const a = [
      alert(1, { LevelId: ALERT_LEVEL.Advisory, EndDate: sec('2026-12-18T20:00:00Z') }),
      alert(2, { LevelId: ALERT_LEVEL.Warning, EndDate: sec('2026-12-19T20:00:00Z') }),
      alert(3, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning }),
      alert(4, { LevelId: ALERT_LEVEL.Warning, EndDate: sec('2026-12-18T22:00:00Z') }),
    ];
    expect(sortAlerts(a).map((x) => x.Id)).toEqual([3, 4, 2, 1]);
  });
});

describe('alertTimeText', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  it('in effect with an end', () => {
    expect(alertTimeText({ OnsetDate: sec('2026-12-18T10:00:00Z'), EndDate: sec('2026-12-19T00:00:00Z') }, now, 'UTC')).toBe('In effect · until Sat 12:00 AM');
  });
  it('starts later', () => {
    expect(alertTimeText({ OnsetDate: sec('2026-12-18T18:00:00Z') }, now, 'UTC')).toBe('Starts Fri 6:00 PM');
  });
  it('falls back to the effective date and the expiration', () => {
    expect(alertTimeText({ EffectiveDate: sec('2026-12-18T10:00:00Z'), ExpirationDate: sec('2026-12-18T15:00:00Z') }, now, 'UTC')).toBe('In effect · until Fri 3:00 PM');
  });
});

describe('vehicleChips and areasKey', () => {
  it('shows 8 and counts the rest', () => {
    const r = vehicleChips(Array.from({ length: 11 }, (_, i) => `V${String(i).padStart(2, '0')}`));
    expect(r.shown).toHaveLength(8);
    expect(r.shown[0]).toBe('V00');
    expect(r.more).toBe(3);
  });
  it('the areas key changes with a version and ignores alerts without a shape', () => {
    expect(areasKey([alert(2), alert(1), alert(3, { HasArea: false })])).toBe('1:1,2:1');
    expect(areasKey([alert(1, { AreaVersion: 2 })])).toBe('1:2');
  });
});

describe('cardAlertLines', () => {
  it('one line per alert the vehicle is in, storms first, nothing for others', () => {
    const alerts = [alert(1), alert(2, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning }), alert(3)];
    const lines = cardAlertLines(10, alerts, [stay(1, 1, 10), stay(2, 2, 10), stay(3, 3, 11)]);
    expect(lines.map((l) => [l.alertId, l.text, l.storm, l.nearby])).toEqual([[2, 'Inside tornado warning', true, false], [1, 'Inside heat advisory', false, false]]);
    expect(cardAlertLines(99, alerts, [stay(1, 1, 10)])).toEqual([]);
  });
});

describe('server references', () => {
  afterEach(() => setAlertRefs(undefined));
  it('fallback colours match the server\'s seeded ones', () => {
    expect([3, 4, 5, 6].map(levelColor)).toEqual(['#fb8c00', '#fdd835', '#29b6f6', '#9e9e9e']);
  });
  it('the references win over the fallback, and an unknown id still falls back', () => {
    setAlertRefs({ Kinds: [{ Id: 1, Name: 'Twister' }], Levels: [{ Id: 2, Name: 'Danger', Color: '#112233' }], Severities: [] });
    expect(kindName(1)).toBe('Twister');
    expect(levelName(2)).toBe('Danger');
    expect(levelColor(2)).toBe('#112233');
    expect(levelName(3)).toBe('Watch');
    expect(kindName(2)).toBe('Severe thunderstorm');
  });
});

describe('inside and nearby', () => {
  const storm = alert(1, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning });
  it('a stay without a proximity is inside (an older server)', () => {
    expect(isNearby(stay(1, 1, 10))).toBe(false);
    expect(isNearby(near(1, 1, 10, 5000))).toBe(true);
  });
  it('distance wording: whole km or miles, under one unit is "less than 1"', () => {
    expect(distanceAwayText(7400, 'Metric')).toBe('7 km away');
    expect(distanceAwayText(7400, 'Standard')).toBe('5 mi away');
    expect(distanceAwayText(600, 'Metric')).toBe('less than 1 km away');
    expect(distanceAwayText(1200, 'Standard')).toBe('less than 1 mi away');
    expect(distanceAwayText(null, 'Metric')).toBe('nearby');
  });
  it('proximity text adds approaching only for a nearby vehicle', () => {
    expect(proximityText(near(1, 1, 10, 7400, true), 'Metric')).toBe('7 km away · approaching');
    expect(proximityText(near(1, 1, 10, 7400, false), 'Metric')).toBe('7 km away');
    expect(proximityText({ ...stay(1, 1, 10), IsApproaching: true }, 'Metric')).toBe('inside');
  });
  it('orders inside first, then nearby nearest first', () => {
    const l = new Map([[10, 'A'], [11, 'B'], [12, 'C'], [13, 'D']]);
    const r = orderStays([near(1, 1, 10, 9000), stay(2, 1, 13), near(3, 1, 11, 3000), stay(4, 1, 12)], (s) => l.get(s.GpsDeviceId)!);
    expect(r.map((s) => s.GpsDeviceId)).toEqual([12, 13, 11, 10]);
  });
  it('counts inside and nearby separately', () => {
    expect(stayCountText([stay(1, 1, 10), stay(2, 1, 11), stay(3, 1, 12), near(4, 1, 13, 1), near(5, 1, 14, 2)])).toBe('3 inside, 2 nearby');
    expect(stayCountText([near(1, 1, 13, 1)])).toBe('1 nearby');
    expect(stayCountText([stay(1, 1, 10)])).toBe('1 inside');
    expect(stayCountText([])).toBe('');
  });
  it('rings: nearby vehicles of severe storms get the near ring, a vehicle inside any storm only the inside ring, other alerts none', () => {
    const storm2 = alert(2, { EventKindId: ALERT_KIND.SevereThunderstorm, LevelId: ALERT_LEVEL.Warning });
    const heat = alert(3);
    const r = stormRingDevices([storm, storm2, heat], [near(1, 1, 20, 8000), near(2, 1, 21, 9000), stay(3, 2, 21), near(4, 3, 22, 1000)]);
    expect(r).toEqual({ inside: [21], nearby: [20] });
  });
  it('the card says how far, and orders inside before nearby', () => {
    const heat = alert(3);
    const lines = cardAlertLines(10, [heat, storm], [stay(1, 3, 10), near(2, 1, 10, 7400, true)], 'Metric');
    expect(lines.map((l) => l.text)).toEqual(['Near tornado warning · 7 km away · approaching', 'Inside heat advisory']);
    expect(lines[0].nearby).toBe(true);
  });
  it('free view: the picked vehicle sees alerts it is only near, too', () => {
    const pickedNear = visibleAlerts([storm], [near(1, 1, 10, 4000)], { view: 'free', selection: { kind: 'device', id: 10 }, alertsOn: true, marineOn: true });
    expect(pickedNear.map((a) => a.Id)).toEqual([1]);
  });
});

describe('alert list paging', () => {
  const al = (id: number) => ({ Id: id, LevelId: 3 } as never);
  it('limits to whole pages but never hides the selected alert', () => {
    const rows = Array.from({ length: 3040 }, (_, i) => al(i + 1));
    expect(alertRowLimit(1, rows, undefined)).toBe(ALERT_PAGE_SIZE);
    expect(alertRowLimit(2, rows, 5)).toBe(2 * ALERT_PAGE_SIZE);
    expect(alertRowLimit(1, rows, 1200)).toBe(1200);
    expect(alertRowLimit(1, rows, 99999)).toBe(ALERT_PAGE_SIZE);
  });
});

// The server writes every DateTime as an integer count of Unix SECONDS and leaves a null out. Each date the client reads has a test with seconds; read as ISO or as
// milliseconds each of these would give "Invalid Date" or a day in January 1970.
describe('dates are Unix seconds', () => {
  const NOW = Date.parse('2026-12-18T12:00:00Z');
  const T = (iso: string) => Date.parse(iso) / 1000;
  it('unixMs converts seconds and treats an absent date as absent', () => {
    expect(unixMs(T('2026-12-18T12:00:00Z'))).toBe(NOW);
    expect(unixMs(undefined)).toBeUndefined();
    expect(unixMs(null)).toBeUndefined();
  });
  it('EndDate: sorts by the soonest end and is written in the end text', () => {
    const early = alert(1, { LevelId: ALERT_LEVEL.Warning, EndDate: T('2026-12-18T20:00:00Z') });
    const late = alert(2, { LevelId: ALERT_LEVEL.Warning, EndDate: T('2026-12-19T20:00:00Z') });
    expect(sortAlerts([late, early]).map((a) => a.Id)).toEqual([1, 2]);
    expect(alertTimeText({ EndDate: T('2026-12-19T00:00:00Z') }, NOW, 'UTC')).toBe('In effect · until Sat 12:00 AM');
  });
  it('ExpirationDate: stands in for a missing EndDate', () => {
    expect(alertTimeText({ ExpirationDate: T('2026-12-18T15:00:00Z') }, NOW, 'UTC')).toBe('In effect · until Fri 3:00 PM');
    const a = alert(1, { LevelId: ALERT_LEVEL.Warning, ExpirationDate: T('2026-12-18T14:00:00Z') });
    const b = alert(2, { LevelId: ALERT_LEVEL.Warning, EndDate: T('2026-12-18T13:00:00Z') });
    expect(sortAlerts([a, b]).map((x) => x.Id)).toEqual([2, 1]);
  });
  it('StartDate, OnsetDate and EffectiveDate: the first present one says when it starts', () => {
    const start = T('2026-12-18T18:00:00Z');
    expect(alertStartSec({ StartDate: start, OnsetDate: 1, EffectiveDate: 2 })).toBe(start);
    expect(alertStartSec({ OnsetDate: start, EffectiveDate: 2 })).toBe(start);
    expect(alertStartSec({ EffectiveDate: start })).toBe(start);
    expect(alertTimeText({ StartDate: start }, NOW, 'UTC')).toBe('Starts Fri 6:00 PM');
    expect(alertTimeText({ OnsetDate: start }, NOW, 'UTC')).toBe('Starts Fri 6:00 PM');
    expect(alertTimeText({ EffectiveDate: start }, NOW, 'UTC')).toBe('Starts Fri 6:00 PM');
    expect(alertTimeText({ EffectiveDate: T('2026-12-18T10:00:00Z') }, NOW, 'UTC')).toBe('In effect');
  });
  it('LeftDate: the clock time of a stay that left', () => {
    expect(clockTimeText(T('2026-12-18T11:30:00Z'), 'UTC')).toBe('11:30 AM');
  });
});

describe('upcoming alerts', () => {
  const NOW = Date.parse('2026-12-18T12:00:00Z');
  const sec = (iso: string) => Date.parse(iso) / 1000;
  it('is more than 5 minutes ahead of now, and re-evaluated with the clock', () => {
    const a = alert(1, { StartDate: sec('2026-12-18T12:06:00Z') });
    expect(isUpcoming(a, NOW)).toBe(true);
    expect(isUpcoming(a, NOW + 90_000)).toBe(false);
    expect(isUpcoming(alert(2, { StartDate: sec('2026-12-18T12:05:00Z') }), NOW)).toBe(false);
    expect(isUpcoming(alert(3, {}), NOW)).toBe(false);
  });
  it('is not a storm ring, not a card line, not in My fleet and not in the Free list', () => {
    const storm = alert(1, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning, StartDate: sec('2026-12-19T06:00:00Z') });
    const stays = [stay(100, 1, 7)];
    expect(stormRingDevices([storm], stays, NOW)).toEqual({ inside: [], nearby: [] });
    expect(stormRingDevices([{ ...storm, StartDate: sec('2026-12-18T11:00:00Z') }], stays, NOW)).toEqual({ inside: [7], nearby: [] });
    expect(cardAlertLines(7, [storm], stays, 'Standard', NOW)).toEqual([]);
    expect(fleetAlerts([storm], stays, NOW)).toEqual([]);
    expect(visibleAlerts([storm], stays, { view: 'free', selection: { kind: 'device', id: 7 }, alertsOn: true, marineOn: true, nowMs: NOW })).toEqual([]);
  });
});

describe('alert list views', () => {
  const NOW = Date.parse('2026-12-18T12:00:00Z');
  const sec = (iso: string) => Date.parse(iso) / 1000;
  const view = { west: -100, south: 30, east: -90, north: 40 };
  const box = (id: number, level: number, extra: Partial<WeatherAlertMapDto> = {}) => alert(id, { LevelId: level, BboxMinLon: -95, BboxMinLat: 35, BboxMaxLon: -94, BboxMaxLat: 36, ...extra });

  it('My fleet keeps the alerts with a stay of the company', () => {
    const alerts = [box(1, ALERT_LEVEL.Advisory), box(2, ALERT_LEVEL.Warning), box(3, ALERT_LEVEL.Watch)];
    expect(fleetAlerts(alerts, [stay(10, 1, 7), near(11, 3, 8, 9000)], NOW).map((a) => a.Id)).toEqual([1, 3]);
  });
  it('the viewport test uses the box, else the marker point, else leaves the alert out', () => {
    expect(alertInViewport(box(1, 2), view)).toBe(true);
    expect(alertInViewport(box(1, 2, { BboxMinLon: -80, BboxMaxLon: -70 }), view)).toBe(false);
    expect(alertInViewport(box(1, 2, { BboxMinLon: -105, BboxMaxLon: -99 }), view)).toBe(true);
    expect(alertInViewport(alert(2, { IconLon: -95, IconLat: 35 }), view)).toBe(true);
    expect(alertInViewport(alert(3, { IconLon: -50, IconLat: 35 }), view)).toBe(false);
    expect(alertInViewport(alert(4, {}), view)).toBe(false);
  });
  it('On this map follows the level chips, hides upcoming until its chip is on, and needs a viewport', () => {
    const chips = new Set<string>(DEFAULT_LEVEL_CHIPS);
    const alerts = [box(1, ALERT_LEVEL.Emergency), box(2, ALERT_LEVEL.Warning), box(3, ALERT_LEVEL.Watch), box(4, ALERT_LEVEL.Advisory), box(5, ALERT_LEVEL.Other), box(6, ALERT_LEVEL.Warning, { StartDate: sec('2026-12-19T00:00:00Z') })];
    const ids = (f: Parameters<typeof mapTabAlerts>[1]) => mapTabAlerts(alerts, f).map((a) => a.Id);
    expect(ids({ viewport: view, chips, upcomingOn: false, nowMs: NOW })).toEqual([1, 2, 3]);
    expect(ids({ viewport: view, chips, upcomingOn: true, nowMs: NOW })).toEqual([1, 2, 3, 6]);
    expect(ids({ viewport: view, chips: new Set(['advisory', 'other']), upcomingOn: false, nowMs: NOW })).toEqual([4, 5]);
    expect(ids({ viewport: undefined, chips, upcomingOn: false, nowMs: NOW })).toEqual([]);
  });
  it('level chips: Warning covers Emergency, an unknown level counts as Other', () => {
    expect(levelChipOn(ALERT_LEVEL.Emergency, new Set(['warning']))).toBe(true);
    expect(levelChipOn(ALERT_LEVEL.Watch, new Set(['warning']))).toBe(false);
    expect(levelChipOn(99, new Set(['other']))).toBe(true);
  });
  it('the map draws the chosen levels plus every alert with a stay, and an upcoming one only with its chip', () => {
    const chips = new Set<string>(DEFAULT_LEVEL_CHIPS);
    const alerts = [box(1, ALERT_LEVEL.Warning), box(2, ALERT_LEVEL.Advisory), box(3, ALERT_LEVEL.Advisory), box(4, ALERT_LEVEL.Warning, { StartDate: sec('2026-12-19T00:00:00Z') }), box(5, ALERT_LEVEL.Advisory, { StartDate: sec('2026-12-19T00:00:00Z') })];
    const stays = [stay(10, 3, 7), stay(11, 5, 7)];
    expect(drawableAlerts(alerts, stays, chips, false, NOW).map((a) => a.Id)).toEqual([1, 3]);
    expect(drawableAlerts(alerts, stays, chips, true, NOW).map((a) => a.Id)).toEqual([1, 3, 4]);
  });
  it('groups by kind and level: storms first, then level, then the larger group, areas by name', () => {
    const list = [
      alert(1, { EventKindId: ALERT_KIND.WinterStorm, LevelId: ALERT_LEVEL.Warning, AreaDescription: 'B County' }),
      alert(2, { EventKindId: ALERT_KIND.WinterStorm, LevelId: ALERT_LEVEL.Warning, AreaDescription: 'A County' }),
      alert(3, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning, AreaDescription: 'C County' }),
      alert(4, { EventKindId: ALERT_KIND.Heat, LevelId: ALERT_LEVEL.Watch, AreaDescription: 'D County' }),
    ];
    const g = groupAlerts(list);
    expect(g.map((x) => x.title)).toEqual(['Tornado warning', 'Winter storm warning', 'Heat watch']);
    expect(g[1].alerts.map((a) => a.Id)).toEqual([2, 1]);
    expect(areaCountText(214)).toBe('214 areas');
    expect(areaCountText(1)).toBe('1 area');
  });
  it('the stale notice names its reasons', () => {
    expect(staleReasonsText(['LifecycleStale', 'OpenWeatherInboxStale'])).toContain('OpenWeather');
    expect(staleReasonsText(['Something'])).toBe('Something');
  });
});

describe('which drawn alerts get an icon marker', () => {
  const view = { west: -110, south: 30, east: -90, north: 45 };
  const at = (Id: number, LevelId: number, lon = -100, lat = 40, extra: Partial<WeatherAlertMapDto> = {}) => alert(Id, { LevelId, IconLon: lon, IconLat: lat, ...extra });

  it('gives an alert with a stay of the company an icon at any level, in view or not', () => {
    const a = [at(1, ALERT_LEVEL.Advisory), at(2, ALERT_LEVEL.Statement, 10, 10), at(3, ALERT_LEVEL.Advisory, 10, 10)];
    // Alert 2 and 3 are out of view; only the one with no stay is left without an icon.
    expect([...iconMarkerIds(a, [stay(1, 1, 10), stay(2, 2, 10)], view)].sort()).toEqual([1, 2]);
  });
  it('otherwise any level in view: Advisory, Statement and Other get icons too while the cap allows', () => {
    const a = [1, 2, 3, 4, 5, 6].map((lv) => at(lv, lv));
    expect([...iconMarkerIds(a, [], view)].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('only inside the view; every one of them while the view is not known yet', () => {
    const a = [at(1, ALERT_LEVEL.Warning), at(2, ALERT_LEVEL.Warning, 20, 40)];
    expect([...iconMarkerIds(a, [], view)]).toEqual([1]);
    expect([...iconMarkerIds(a, [], undefined)].sort()).toEqual([1, 2]);
  });
  it('uses the centre of the bounding box for an alert without an icon point', () => {
    const boxed = alert(1, { LevelId: ALERT_LEVEL.Warning, BboxMinLon: -101, BboxMaxLon: -99, BboxMinLat: 39, BboxMaxLat: 41 });
    expect(iconMarkerIds([boxed], [], view).has(1)).toBe(true);
    expect(iconMarkerIds([alert(2, { LevelId: ALERT_LEVEL.Warning })], [], view).size).toBe(0);
  });
  it('caps the ones without a stay at the cap (counting those with a stay), the most serious first, then the earliest start; the lower levels stay round', () => {
    expect(ICON_MARKER_CAP).toBe(500);
    // 800 alerts: 400 Watch (ids 1..400) and 400 Warning (ids 401..800); StartDate repeats every 400.
    const many = Array.from({ length: 800 }, (_, i) => at(i + 1, i < 400 ? ALERT_LEVEL.Watch : ALERT_LEVEL.Warning, -100, 40, { StartDate: 1_000_000 + (i % 400) }));
    const ids = iconMarkerIds(many, [], view);
    expect(ids.size).toBe(ICON_MARKER_CAP);
    // All 400 warnings are in, and 100 of the 400 watches: the ones that started first (ids 1..100).
    for (let i = 401; i <= 800; i++) expect(ids.has(i)).toBe(true);
    for (let i = 1; i <= 100; i++) expect(ids.has(i)).toBe(true);
    expect(ids.has(101)).toBe(false);
    // Ten stay alerts in view take ten of the slots, and are always in.
    const stays = Array.from({ length: 10 }, (_, i) => stay(i + 1, 1000 + i, 10));
    const withStays = [...many, ...stays.map((s) => at(s.WeatherAlertId, ALERT_LEVEL.Advisory))];
    const out = iconMarkerIds(withStays, stays, view);
    expect(out.size).toBe(ICON_MARKER_CAP);
    for (let i = 1000; i < 1010; i++) expect(out.has(i)).toBe(true);
  });
  it('gives every alert an icon when the view holds fewer than the cap (383 drawn, as seen over North America)', () => {
    const drawn = Array.from({ length: 383 }, (_, i) => at(i + 1, 1 + (i % 6)));
    expect(iconMarkerIds(drawn, [], view).size).toBe(383);
  });
  it('gives a Test alert an icon only when it has a stay', () => {
    const test = at(1, ALERT_LEVEL.Warning, -100, 40, { EventKindId: ALERT_KIND.Test });
    expect(iconMarkerIds([test], [], view).size).toBe(0);
    expect(iconMarkerIds([test], [stay(1, 1, 10)], view).has(1)).toBe(true);
  });
});

describe('the legend of the drawn alerts', () => {
  const now = Date.now();
  const sec = (h: number) => Math.floor(now / 1000 + h * 3600);
  beforeEach(() => setAlertRefs(undefined));
  it('has one row per level present, in level order, never one per kind, and a Starts later row only for upcoming ones', () => {
    const drawn = [alert(1, { LevelId: ALERT_LEVEL.Watch, EventKindId: ALERT_KIND.Wind }), alert(2, { LevelId: ALERT_LEVEL.Warning, EventKindId: ALERT_KIND.Tornado }), alert(3, { LevelId: ALERT_LEVEL.Warning, EventKindId: ALERT_KIND.Flood })];
    const l = alertLegend(drawn, now);
    expect(l.rows.map((r) => r.levelId)).toEqual([ALERT_LEVEL.Warning, ALERT_LEVEL.Watch]);
    expect(l.rows[0]).toEqual({ levelId: ALERT_LEVEL.Warning, name: levelName(ALERT_LEVEL.Warning), color: levelColor(ALERT_LEVEL.Warning) });
    expect(l.startsLater).toBe(false);
    const later = alertLegend([...drawn, alert(4, { LevelId: ALERT_LEVEL.Advisory, StartDate: sec(5) })], now);
    expect(later.startsLater).toBe(true);
    // An upcoming alert adds the Starts later row, not a row of its own level.
    expect(later.rows.map((r) => r.levelId)).toEqual([ALERT_LEVEL.Warning, ALERT_LEVEL.Watch]);
  });
});

describe('the card line carries the kind and level for its icon', () => {
  it('names the event kind and level of each line', () => {
    const lines = cardAlertLines(10, [alert(1, { EventKindId: ALERT_KIND.Flood, LevelId: ALERT_LEVEL.Watch })], [stay(1, 1, 10)]);
    expect(lines[0]).toMatchObject({ eventKindId: ALERT_KIND.Flood, levelId: ALERT_LEVEL.Watch });
  });
});

describe('the icon cap with thousands of alerts', () => {
  const view = { west: -110, south: 30, east: -90, north: 45 };
  it('holds at the cap (500) with 3040 alerts of all levels, keeps the most serious, and lets stay alerts win at any level', () => {
    const all = Array.from({ length: 3040 }, (_, i) => alert(i + 1, { LevelId: 1 + (i % 6), IconLon: -100, IconLat: 40, StartDate: 1_000_000 + i }));
    const stays = [stay(1, 6, 10), stay(2, 12, 10)]; // ids 6 and 12 are level Other
    const ids = iconMarkerIds(all, stays, view);
    expect(ids.size).toBe(ICON_MARKER_CAP);
    expect(ids.has(6) && ids.has(12)).toBe(true);
    const levels = new Map(all.map((a) => [a.Id, a.LevelId]));
    const withoutStays = [...ids].filter((id) => id !== 6 && id !== 12);
    // 498 slots are left, and 507 Emergency alerts exist: every other icon is an Emergency one, and no Advisory or lower one got in.
    expect(withoutStays.every((id) => levels.get(id) === ALERT_LEVEL.Emergency)).toBe(true);
  });
  it('gives the lower levels the slots a quiet view leaves over', () => {
    const few = [alert(1, { LevelId: ALERT_LEVEL.Warning, IconLon: -100, IconLat: 40 }), alert(2, { LevelId: ALERT_LEVEL.Advisory, IconLon: -100, IconLat: 40, StartDate: 5 }), alert(3, { LevelId: ALERT_LEVEL.Advisory, IconLon: -100, IconLat: 40, StartDate: 3 })];
    expect([...iconMarkerIds(few, [], view, 2)]).toEqual([1, 3]);
  });
});

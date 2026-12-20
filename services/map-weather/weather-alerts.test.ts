import type { WeatherAlertDeviceMapDto, WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import { setAlertRefs, kindName, levelColor, levelName, cardAlertLines, alertColor, alertTimeText, alertTitle, areasKey, ALERT_KIND, ALERT_LEVEL, isSevereStorm, sortAlerts, STORM_COLOR, stormRingDevices, vehicleChips, distanceAwayText, isNearby, orderStays, proximityText, stayCountText, visibleAlerts, alertListRows, alertRowLimit, ALERT_PAGE_SIZE } from './weather-alerts';

const alert = (Id: number, extra: Partial<WeatherAlertMapDto> = {}): WeatherAlertMapDto => ({ Id, ProviderId: 1, EventKindId: ALERT_KIND.Heat, LevelId: ALERT_LEVEL.Advisory, SeverityId: 3, IsMarine: false, AreaVersion: 1, HasArea: true, ...extra });
const stay = (Id: number, WeatherAlertId: number, GpsDeviceId: number): WeatherAlertDeviceMapDto => ({ Id, WeatherAlertId, GpsDeviceId, EnteredDate: '2026-12-18T10:00:00Z' });
const near = (Id: number, WeatherAlertId: number, GpsDeviceId: number, DistanceM: number | null, IsApproaching = false): WeatherAlertDeviceMapDto => ({ ...stay(Id, WeatherAlertId, GpsDeviceId), ProximityId: 2, InsideEnteredDate: null, DistanceM, IsApproaching });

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
      alert(1, { LevelId: ALERT_LEVEL.Advisory, EndDate: '2026-12-18T20:00:00Z' }),
      alert(2, { LevelId: ALERT_LEVEL.Warning, EndDate: '2026-12-19T20:00:00Z' }),
      alert(3, { EventKindId: ALERT_KIND.Tornado, LevelId: ALERT_LEVEL.Warning }),
      alert(4, { LevelId: ALERT_LEVEL.Warning, EndDate: '2026-12-18T22:00:00Z' }),
    ];
    expect(sortAlerts(a).map((x) => x.Id)).toEqual([3, 4, 2, 1]);
  });
});

describe('alertTimeText', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  it('in effect with an end', () => {
    expect(alertTimeText({ OnsetDate: '2026-12-18T10:00:00Z', EndDate: '2026-12-19T00:00:00Z' }, now, 'UTC')).toBe('In effect · until Sat 12:00 AM');
  });
  it('starts later', () => {
    expect(alertTimeText({ OnsetDate: '2026-12-18T18:00:00Z' }, now, 'UTC')).toBe('Starts Fri 6:00 PM');
  });
  it('falls back to the effective date and the expiration', () => {
    expect(alertTimeText({ EffectiveDate: '2026-12-18T10:00:00Z', ExpirationDate: '2026-12-18T15:00:00Z' }, now, 'UTC')).toBe('In effect · until Fri 3:00 PM');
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

describe('alert list paging and scope', () => {
  const al = (id: number) => ({ Id: id, LevelId: 3 } as never);
  const st = (alertId: number, device: number) => ({ Id: alertId * 10 + device, WeatherAlertId: alertId, GpsDeviceId: device } as never);
  it('keeps the alerts of the shown vehicles first, in both scopes', () => {
    const alerts = [al(1), al(2), al(3), al(4)];
    const stays = [st(3, 7), st(4, 7), st(2, 99)];
    const vehicles = new Set([7]);
    expect(alertListRows(alerts, stays, vehicles, 'mine')).toEqual({ rows: [al(3), al(4)], mineCount: 2 });
    expect(alertListRows(alerts, stays, vehicles, 'all').rows.map((a) => a.Id)).toEqual([3, 4, 1, 2]);
    expect(alertListRows(alerts, [], vehicles, 'mine')).toEqual({ rows: [], mineCount: 0 });
  });
  it('limits to whole pages but never hides the selected alert', () => {
    const rows = Array.from({ length: 3040 }, (_, i) => al(i + 1));
    expect(alertRowLimit(1, rows, undefined)).toBe(ALERT_PAGE_SIZE);
    expect(alertRowLimit(2, rows, 5)).toBe(2 * ALERT_PAGE_SIZE);
    expect(alertRowLimit(1, rows, 1200)).toBe(1200);
    expect(alertRowLimit(1, rows, 99999)).toBe(ALERT_PAGE_SIZE);
  });
});

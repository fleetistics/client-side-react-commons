import { MapActivityStatus, MapDeviceStatus, MapStateStatus, MapUserStatus } from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import type {
  CompanyMapContextDelta,
  CompanyMapDeviceStateDto,
  MapDeviceDto,
  MapUserDto,
  WeatherAlertDeviceMapDto,
  WeatherAlertMapDto,
} from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import {
  applyCompanyMapDelta,
  buildCompanyMapItems,
  buildCompanyMapUsers,
  createEmptyCompanyMapContext,
} from './company-map-context-updater';
import type { CompanyMapItem } from './company-map-context';

/** The server writes dates as Unix seconds. */
const sec = (iso: string): number => Date.parse(iso) / 1000;

const user = (Id: number, extra: Partial<MapUserDto> = {}): MapUserDto => ({ Id, DisplayName: `User ${Id}`, StatusId: MapUserStatus.Active, ...extra });
const device = (Id: number, extra: Partial<MapDeviceDto> = {}): MapDeviceDto => ({ Id, SerialNumber: `SN${Id}`, StatusId: MapDeviceStatus.Active, ...extra });
const state = (GpsDeviceId: number, extra: Partial<CompanyMapDeviceStateDto> = {}): CompanyMapDeviceStateDto => ({
  GpsDeviceId, Latitude: 27.9, Longitude: -82.4, LatestUpdate: 100, StatusId: MapStateStatus.Visible, IsHidden: false, ...extra,
});
const delta = (d: Partial<CompanyMapContextDelta>): CompanyMapContextDelta => ({ DbLastUpdate: 1000, ...d });

function load(d: CompanyMapContextDelta) {
  const context = createEmptyCompanyMapContext();
  applyCompanyMapDelta(context, d);
  return { context, items: buildCompanyMapItems(context, []) };
}

describe('applyCompanyMapDelta + buildCompanyMapItems', () => {
  it('builds one item per active device with a state, labelled from the entities', () => {
    const { items } = load(delta({
      Users: [user(1, { DisplayName: 'Ann', IconKeyOnMap: 7 })],
      Devices: [device(10, { Name: ' Truck 1 ' }), device(11), device(12, { UserId: 1 }), device(13, { Name: 'No state' })],
      DeviceMapStates: [state(10), state(11), state(12)],
    }));
    expect(items.map((i) => [i.Id, i.Kind, i.Label])).toEqual([
      [10, 'device', 'Truck 1'],  // the device name, trimmed
      [11, 'device', 'SN11'],     // no name: the serial number
      [12, 'user', 'Ann'],        // a phone: the user's name, never anything from the map state
    ]);
    expect(items[2].UserId).toBe(1);
    expect(items[2].IconKey).toBe(7);
  });

  it('stores the cursor and the member hash', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ DbLastUpdate: 4242, Users: [user(1)], MemberIds: [1], MemberSetHash: 'abc' }));
    expect(context.DbLastUpdate).toBe(4242);
    expect(context.MemberSetHash).toBe('abc');
  });

  it('draws no marker for a hidden or invisible state, and drops it when it turns hidden', () => {
    const { context } = load(delta({ Devices: [device(10), device(11), device(12)], DeviceMapStates: [state(10, { IsHidden: true }), state(11, { StatusId: MapStateStatus.Invisible }), state(12)] }));
    expect([...context.States.keys()]).toEqual([12]);
    applyCompanyMapDelta(context, delta({ DeviceMapStates: [state(12, { IsHidden: true })] }));
    expect(context.States.size).toBe(0);
  });

  it('removes a user who is not active, with their phones and those phones\' states', () => {
    const { context } = load(delta({ Users: [user(1), user(2)], Devices: [device(10, { UserId: 1 }), device(11, { UserId: 2 }), device(12)], DeviceMapStates: [state(10), state(11), state(12)] }));
    const flags = applyCompanyMapDelta(context, delta({ Users: [user(1, { StatusId: MapUserStatus.Suspended })] }));
    expect(flags.users && flags.items).toBe(true);
    expect([...context.Users.keys()]).toEqual([2]);
    expect([...context.Devices.keys()].sort()).toEqual([11, 12]);
    expect([...context.States.keys()].sort()).toEqual([11, 12]);
  });

  it('removes a device that is not active, with its state', () => {
    const { context } = load(delta({ Devices: [device(10)], DeviceMapStates: [state(10)] }));
    applyCompanyMapDelta(context, delta({ Devices: [device(10, { StatusId: MapDeviceStatus.Inactive })] }));
    expect(context.Devices.size).toBe(0);
    expect(context.States.size).toBe(0);
  });

  it('removes the users that are missing from the member list, with their phones and states', () => {
    const { context } = load(delta({ Users: [user(1), user(2), user(3)], Devices: [device(10, { UserId: 1 }), device(11, { UserId: 2 }), device(12, { UserId: 3 })], DeviceMapStates: [state(10), state(11), state(12)], MemberIds: [1, 2, 3], MemberSetHash: 'h1' }));
    const flags = applyCompanyMapDelta(context, delta({ MemberIds: [2], MemberSetHash: 'h2' }));
    expect(flags.users && flags.items).toBe(true);
    expect([...context.Users.keys()]).toEqual([2]);
    expect([...context.Devices.keys()]).toEqual([11]);
    expect([...context.States.keys()]).toEqual([11]);
    expect(context.MemberSetHash).toBe('h2');
  });

  it('reports a protocol error, and changes nothing, when the member list and its hash do not come together', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ DbLastUpdate: 5, Users: [user(1)] }));
    expect(applyCompanyMapDelta(context, delta({ DbLastUpdate: 9, MemberIds: [] })).protocolError).toBe(true);
    expect(applyCompanyMapDelta(context, delta({ DbLastUpdate: 9, MemberSetHash: 'x' })).protocolError).toBe(true);
    expect(context.DbLastUpdate).toBe(5);
    expect(context.Users.size).toBe(1);
  });

  it('shows a state that arrives before its device row once the device arrives', () => {
    const { context } = load(delta({ DeviceMapStates: [state(10)] }));
    expect(buildCompanyMapItems(context, [])).toEqual([]);
    applyCompanyMapDelta(context, delta({ Devices: [device(10)] }));
    expect(buildCompanyMapItems(context, []).map((i) => i.Id)).toEqual([10]);
  });

  it('shows a heading only while the device is moving', () => {
    const { items } = load(delta({
      Devices: [device(10), device(11), device(12), device(13)],
      DeviceMapStates: [
        state(10, { ActivityStatusId: MapActivityStatus.Driving, Dir: 90 }),
        state(11, { ActivityStatusId: MapActivityStatus.Stopped, Dir: 90 }),
        state(12, { ActivityStatusId: MapActivityStatus.Walking }),         // moving, direction unknown
        state(13, { ActivityStatusId: MapActivityStatus.OnBicycle, Dir: 0 }), // north is a heading, not "unknown"
      ],
    }));
    expect(items.map((i) => i.Heading)).toEqual([90, undefined, undefined, 0]);
  });

  it('carries the warning flags of the state, and none when the state has none', () => {
    const { items } = load(delta({
      Devices: [device(10), device(11), device(12)],
      DeviceMapStates: [state(10, { WarningFlags: 3 }), state(11), state(12, { WarningFlags: 0 })],
    }));
    expect(items.map((i) => [i.Id, i.WarningFlags])).toEqual([[10, 3], [11, undefined], [12, undefined]]);
  });

  it('follows a warning that appears or clears: a state replaces the previous one whole', () => {
    const { context, items } = load(delta({ Devices: [device(10)], DeviceMapStates: [state(10)] }));
    expect(items[0].WarningFlags).toBeUndefined();

    applyCompanyMapDelta(context, delta({ DeviceMapStates: [state(10, { WarningFlags: 1 })] }));
    const raised = buildCompanyMapItems(context, items);
    expect(raised[0].WarningFlags).toBe(1);
    expect(raised[0]).not.toBe(items[0]);   // only the flags changed, and that is enough for a new object

    applyCompanyMapDelta(context, delta({ DeviceMapStates: [state(10)] }));   // the server omits the value: none
    const cleared = buildCompanyMapItems(context, raised);
    expect(cleared[0].WarningFlags).toBeUndefined();
  });

  it('follows a rename of a user or a device in the label', () => {
    const { context, items } = load(delta({ Users: [user(1, { DisplayName: 'Ann' })], Devices: [device(10, { UserId: 1 }), device(11, { Name: 'Old' })], DeviceMapStates: [state(10), state(11)] }));
    applyCompanyMapDelta(context, delta({ Users: [user(1, { DisplayName: 'Anna' })], Devices: [device(11, { Name: 'New' })] }));
    expect(buildCompanyMapItems(context, items).map((i) => i.Label)).toEqual(['Anna', 'New']);
  });

  it('skips a phone whose user is not a member', () => {
    const { items } = load(delta({ Devices: [device(10, { UserId: 99 })], DeviceMapStates: [state(10)] }));
    expect(items).toEqual([]);
  });
});

describe('item identity', () => {
  const full = () => load(delta({ Users: [user(1)], Devices: [device(10), device(11), device(12, { UserId: 1 })], DeviceMapStates: [state(10), state(11), state(12)] }));

  it('returns the very same array when nothing changed', () => {
    const { context, items } = full();
    applyCompanyMapDelta(context, delta({ DbLastUpdate: 2000, DeviceMapStates: [state(10)] })); // the same state again
    expect(buildCompanyMapItems(context, items)).toBe(items);
  });

  it('keeps the objects of unchanged items and replaces only the one that moved', () => {
    const { context, items } = full();
    applyCompanyMapDelta(context, delta({ DbLastUpdate: 2000, DeviceMapStates: [state(11, { Latitude: 28.5 })] }));
    const next = buildCompanyMapItems(context, items);
    expect(next).not.toBe(items);
    expect(next[0]).toBe(items[0]);
    expect(next[1]).not.toBe(items[1]);
    expect(next[1].Latitude).toBe(28.5);
    expect(next[2]).toBe(items[2]);
  });

  it('drops a removed item and keeps the others by identity', () => {
    const { context, items } = full();
    applyCompanyMapDelta(context, delta({ DbLastUpdate: 2000, Devices: [device(11, { StatusId: MapDeviceStatus.Inactive })] }));
    const next = buildCompanyMapItems(context, items);
    expect(next.map((i: CompanyMapItem) => i.Id)).toEqual([10, 12]);
    expect(next[0]).toBe(items[0]);
    expect(next[1]).toBe(items[2]);
  });
});

describe('buildCompanyMapUsers', () => {
  it('lists the members by name, with the marker of their phone, and keeps entries that did not change', () => {
    const { context, items } = load(delta({ Users: [user(2, { DisplayName: 'Bob' }), user(1, { DisplayName: 'Ann' })], Devices: [device(10, { UserId: 1 })], DeviceMapStates: [state(10)] }));
    const users = buildCompanyMapUsers(context, items, []);
    expect(users.map((u) => [u.User.DisplayName, u.DeviceId])).toEqual([['Ann', 10], ['Bob', undefined]]);
    expect(buildCompanyMapUsers(context, items, users)).toBe(users);
    applyCompanyMapDelta(context, delta({ Users: [user(2, { DisplayName: 'Bobby' })] }));
    const next = buildCompanyMapUsers(context, items, users);
    expect(next[0]).toBe(users[0]);
    expect(next[1]).not.toBe(users[1]);
  });
});

describe('weather alerts in the delta', () => {
  const alert = (Id: number, extra: Partial<WeatherAlertMapDto> = {}): WeatherAlertMapDto => ({ Id, ProviderId: 1, EventKindId: 2, LevelId: 2, SeverityId: 2, IsMarine: false, AreaVersion: 1, HasArea: true, ...extra });
  const stay = (Id: number, WeatherAlertId: number, GpsDeviceId = 10): WeatherAlertDeviceMapDto => ({ Id, WeatherAlertId, GpsDeviceId, EnteredDate: sec('2026-12-18T10:00:00Z') });

  it('stores alerts and stays and flags the change', () => {
    const context = createEmptyCompanyMapContext();
    const flags = applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1), alert(2)], WeatherAlertDevices: [stay(100, 1)] }));
    expect(flags.alerts).toBe(true);
    expect(flags.items).toBe(false);
    expect([...context.WeatherAlerts.keys()]).toEqual([1, 2]);
    expect([...context.WeatherAlertDevices.keys()]).toEqual([100]);
  });

  it('replaces a changed alert by id', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1, { AreaVersion: 1 })] }));
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1, { AreaVersion: 2 })] }));
    expect(context.WeatherAlerts.get(1)?.AreaVersion).toBe(2);
  });

  it('a removed alert takes its stays with it, and others stay', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1), alert(2)], WeatherAlertDevices: [stay(100, 1), stay(101, 2)] }));
    const flags = applyCompanyMapDelta(context, delta({ RemovedWeatherAlertIds: [1] }));
    expect(flags.alerts).toBe(true);
    expect([...context.WeatherAlerts.keys()]).toEqual([2]);
    expect([...context.WeatherAlertDevices.keys()]).toEqual([101]);
  });

  it('an alert both sent and removed in one answer ends removed', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1)], WeatherAlertDevices: [stay(100, 1)], RemovedWeatherAlertIds: [1] }));
    expect(context.WeatherAlerts.size).toBe(0);
    // The stay arrived in the same answer, after the removal swept: the server never sends a stay of a removed alert, but if it did the id removal list wins next time.
    applyCompanyMapDelta(context, delta({ RemovedWeatherAlertDeviceIds: [100] }));
    expect(context.WeatherAlertDevices.size).toBe(0);
  });

  it('the same stay row turns from nearby to inside when it comes again', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1)], WeatherAlertDevices: [{ ...stay(100, 1), ProximityId: 2, InsideEnteredDate: undefined, DistanceM: 5000, IsApproaching: true }] }));
    expect(context.WeatherAlertDevices.get(100)?.DistanceM).toBe(5000);
    const flags = applyCompanyMapDelta(context, delta({ WeatherAlertDevices: [{ ...stay(100, 1), ProximityId: 1, InsideEnteredDate: sec('2026-12-18T11:00:00Z'), DistanceM: null, IsApproaching: false }] }));
    expect(flags.alerts).toBe(true);
    expect(context.WeatherAlertDevices.size).toBe(1);
    expect(context.WeatherAlertDevices.get(100)).toMatchObject({ ProximityId: 1, DistanceM: null });
  });

  it('an alert id the client never saw (it ended before the first answer) is removed without a fuss', () => {
    // The server drops an alert as soon as its end passes, even if the feeder has not ended it, so a removal can name an id this client never held.
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1)], WeatherAlertDevices: [stay(100, 1)] }));
    const flags = applyCompanyMapDelta(context, delta({ RemovedWeatherAlertIds: [999], RemovedWeatherAlertDeviceIds: [888] }));
    expect(flags.alerts).toBeFalsy();
    expect(context.WeatherAlerts.size).toBe(1);
    expect(context.WeatherAlertDevices.size).toBe(1);
    // And the alert it did hold goes, with its stay, when its end passes.
    applyCompanyMapDelta(context, delta({ RemovedWeatherAlertIds: [1] }));
    expect(context.WeatherAlerts.size).toBe(0);
    expect(context.WeatherAlertDevices.size).toBe(0);
  });

  it('removing a stay that is not there changes nothing', () => {
    const context = createEmptyCompanyMapContext();
    const flags = applyCompanyMapDelta(context, delta({ RemovedWeatherAlertDeviceIds: [5], RemovedWeatherAlertIds: [7] }));
    expect(flags.alerts).toBe(false);
  });

  it('a delta without alert sections does not touch them', () => {
    const context = createEmptyCompanyMapContext();
    applyCompanyMapDelta(context, delta({ WeatherAlerts: [alert(1)] }));
    const flags = applyCompanyMapDelta(context, delta({ Devices: [device(10)] }));
    expect(flags.alerts).toBe(false);
    expect(context.WeatherAlerts.size).toBe(1);
  });
});

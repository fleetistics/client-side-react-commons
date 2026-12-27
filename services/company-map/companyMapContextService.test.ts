import { MapDeviceStatus, MapStateStatus, MapUserStatus } from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import type { CompanyMapContextDelta, CompanyMapContextRequest } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import { AppStateContext, type AppStateListener, type IAppStateContext } from '@/client-side.Commons/services/missions/app-state-context';
import type { MapIconConfig } from '@/client-side.Commons/dataLayer/model/map-icons/map-icon-config';
import { MapIconConfigService, type MapIconConfigTransport } from '@/client-side.Commons/services/map-icons/mapIconConfigService';
import { CompanyMapContextService, type CompanyMapTransportResult } from './companyMapContextService';

/** The server writes dates as Unix seconds. */
const sec = (iso: string): number => Date.parse(iso) / 1000;

// A fake app: visible or hidden at will. It must be installed before the service is first used, because the service
// subscribes to it once.
class FakeAppState implements IAppStateContext {
  active = true;
  listeners: AppStateListener[] = [];
  GetIsAppActive = () => this.active;
  GetIsAppInited = () => true;
  SubscribeIsAppActive(l: AppStateListener) { this.listeners.push(l); return () => { this.listeners = this.listeners.filter((x) => x !== l); }; }
  set(active: boolean) { this.active = active; this.listeners.forEach((l) => l(active)); }
}
const app = new FakeAppState();
AppStateContext.SetInstance(app);

const PERIOD = 5000;
const full = (cursor = 1000, extra: Partial<CompanyMapContextDelta> = {}): CompanyMapTransportResult => ({
  status: 200,
  body: {
    DbLastUpdate: cursor, DoReloadAll: true,
    Users: [{ Id: 1, DisplayName: 'Ann', StatusId: MapUserStatus.Active }],
    Devices: [{ Id: 10, SerialNumber: 'SN10', Name: 'Truck', StatusId: MapDeviceStatus.Active }],
    DeviceMapStates: [{ GpsDeviceId: 10, Latitude: 1, Longitude: 2, LatestUpdate: 1, StatusId: MapStateStatus.Visible, IsHidden: false }],
    MemberIds: [1], MemberSetHash: 'h1',
    ...extra,
  },
});

let calls: CompanyMapContextRequest[];
let answers: (() => Promise<CompanyMapTransportResult>)[];
const next = (r: CompanyMapTransportResult) => answers.push(async () => r);

beforeEach(() => {
  jest.useFakeTimers();
  app.active = true;
  calls = [];
  answers = [];
  CompanyMapContextService.SetPeriodMs(PERIOD);
  CompanyMapContextService.SetTransport(async (request) => {
    calls.push(request);
    const answer = answers.shift();
    return answer ? answer() : { status: 204 };
  });
  // The icon configuration is started with the map; by default its load never finishes, so these tests see requests without a version.
  MapIconConfigService.SetTransport(() => new Promise(() => {}));
});
afterEach(() => {
  CompanyMapContextService.Stop();
  CompanyMapContextService.SetTransport(undefined);
  MapIconConfigService.SetTransport(undefined);
  jest.useRealTimers();
});

const tick = (ms: number) => jest.advanceTimersByTimeAsync(ms);

describe('CompanyMapContextService', () => {
  it('starts with a full request, then continues from the cursor and the member hash', async () => {
    next(full(1000));
    next({ status: 200, body: { DbLastUpdate: 2000 } });
    CompanyMapContextService.Start();
    await tick(0);
    expect(calls).toEqual([{}]);
    expect(CompanyMapContextService.StatusSnapshot).toBe('ready');
    expect(CompanyMapContextService.ItemsSnapshot.map((i) => i.Label)).toEqual(['Truck']);

    await tick(PERIOD);
    expect(calls[1]).toEqual({ DbLastUpdate: 1000, MemberSetHash: 'h1' });
    await tick(PERIOD);
    expect(calls[2]).toEqual({ DbLastUpdate: 2000, MemberSetHash: 'h1' });
  });

  it('keeps the cursor after a 204', async () => {
    next(full(1000));
    next({ status: 204 });
    CompanyMapContextService.Start();
    await tick(PERIOD * 2);
    expect(calls[2]).toEqual({ DbLastUpdate: 1000, MemberSetHash: 'h1' });
    expect(CompanyMapContextService.StatusSnapshot).toBe('ready');
  });

  it.each([403, 410])('goes unavailable, clears everything and stops polling on a %i', async (status) => {
    next(full(1000));
    next({ status });
    CompanyMapContextService.Start();
    await tick(PERIOD);
    expect(CompanyMapContextService.StatusSnapshot).toBe('unavailable');
    expect(CompanyMapContextService.ItemsSnapshot).toEqual([]);
    expect(CompanyMapContextService.UsersSnapshot).toEqual([]);
    const before = calls.length;
    await tick(PERIOD * 5);
    expect(calls.length).toBe(before);
  });

  it('keeps the data on a failure, shows the error state, backs off, and recovers', async () => {
    next(full(1000));
    next({ status: 0 });
    next({ status: 500 });
    next({ status: 204 });
    CompanyMapContextService.Start();
    await tick(0);
    await tick(PERIOD);              // poll 2 fails
    expect(CompanyMapContextService.StatusSnapshot).toBe('error');
    expect(CompanyMapContextService.ItemsSnapshot).toHaveLength(1);
    await tick(PERIOD);              // delay is now 2 x period: nothing yet
    expect(calls).toHaveLength(2);
    await tick(PERIOD);              // poll 3 fails, delay 4 x period
    expect(calls).toHaveLength(3);
    await tick(PERIOD * 3);
    expect(calls).toHaveLength(3);
    await tick(PERIOD);
    expect(calls).toHaveLength(4);   // poll 4 succeeds
    expect(CompanyMapContextService.StatusSnapshot).toBe('ready');
    await tick(PERIOD);
    expect(calls).toHaveLength(5);   // back to the normal period
  });

  it('never runs two polls at once', async () => {
    let release!: (r: CompanyMapTransportResult) => void;
    answers.push(() => new Promise((resolve) => { release = resolve; }));
    CompanyMapContextService.Start();
    await tick(PERIOD * 4);          // the first request is still waiting
    expect(calls).toHaveLength(1);
    release(full(1000));
    await tick(0);
    expect(calls).toHaveLength(1);
    await tick(PERIOD);
    expect(calls).toHaveLength(2);
  });

  it('does not poll while the app is hidden, and catches up at once when it is visible again', async () => {
    next(full(1000));
    CompanyMapContextService.Start();
    await tick(0);
    app.set(false);
    await tick(PERIOD * 6);
    expect(calls).toHaveLength(1);
    app.set(true);
    await tick(0);
    expect(calls).toHaveLength(2);
    expect(calls[1]).toEqual({ DbLastUpdate: 1000, MemberSetHash: 'h1' });  // the cursor survived the pause
    await tick(PERIOD);
    expect(calls).toHaveLength(3);
  });

  it('loads once even when the app is hidden at start, but then waits', async () => {
    app.active = false;
    next(full(1000));
    CompanyMapContextService.Start();
    await tick(PERIOD * 3);
    expect(calls).toHaveLength(1);
    expect(CompanyMapContextService.StatusSnapshot).toBe('ready');
  });

  it('Stop clears the state and a later Start loads from scratch', async () => {
    next(full(1000));
    CompanyMapContextService.Start();
    await tick(0);
    CompanyMapContextService.Stop();
    expect(CompanyMapContextService.StatusSnapshot).toBe('idle');
    expect(CompanyMapContextService.ItemsSnapshot).toEqual([]);
    next(full(3000));
    CompanyMapContextService.Start();
    await tick(0);
    expect(calls[calls.length - 1]).toEqual({});
  });

  it('ignores an answer that arrives after Stop', async () => {
    let release!: (r: CompanyMapTransportResult) => void;
    answers.push(() => new Promise((resolve) => { release = resolve; }));
    CompanyMapContextService.Start();
    await tick(0);
    CompanyMapContextService.Stop();
    release(full(1000));
    await tick(0);
    expect(CompanyMapContextService.ItemsSnapshot).toEqual([]);
    expect(CompanyMapContextService.StatusSnapshot).toBe('idle');
  });

  it('coalesces repeated full-refresh requests into one request without a cursor', async () => {
    next(full(1000));
    CompanyMapContextService.Start();
    await tick(0);
    next(full(2000, { Users: [{ Id: 1, DisplayName: 'Anna', StatusId: MapUserStatus.Active }] }));
    CompanyMapContextService.SetFullRefreshIsNeeded();
    CompanyMapContextService.SetFullRefreshIsNeeded();
    CompanyMapContextService.SetFullRefreshIsNeeded();
    await tick(150);
    expect(calls).toHaveLength(2);
    expect(calls[1]).toEqual({});
    expect(CompanyMapContextService.UsersSnapshot[0].User.DisplayName).toBe('Anna');
  });

  it('asks for a full reload when a delta breaks the protocol', async () => {
    next(full(1000));
    next({ status: 200, body: { DbLastUpdate: 2000, MemberIds: [1] } }); // no hash
    next(full(3000));
    CompanyMapContextService.Start();
    await tick(PERIOD);
    await tick(150);
    expect(calls[2]).toEqual({});
  });

  it('notifies listeners only for the group that changed, and keeps item identity across polls', async () => {
    next(full(1000));
    next({ status: 200, body: { DbLastUpdate: 2000, DeviceMapStates: [{ GpsDeviceId: 10, Latitude: 9, Longitude: 2, LatestUpdate: 2, StatusId: MapStateStatus.Visible, IsHidden: false }] } });
    const items = jest.fn();
    const users = jest.fn();
    const unsubscribe = [CompanyMapContextService.Subscribe('items', items), CompanyMapContextService.Subscribe('users', users)];
    CompanyMapContextService.Start();
    await tick(0);
    const first = CompanyMapContextService.ItemsSnapshot;
    expect(items).toHaveBeenCalledTimes(1);
    expect(users).toHaveBeenCalledTimes(1);
    await tick(PERIOD);
    expect(items).toHaveBeenCalledTimes(2);   // the item moved
    expect(users).toHaveBeenCalledTimes(1);   // the members did not change
    expect(CompanyMapContextService.ItemsSnapshot[0]).not.toBe(first[0]);
    expect(CompanyMapContextService.ItemById(10)?.Latitude).toBe(9);
    unsubscribe.forEach((u) => u());
  });

  describe('icon configuration', () => {
    const iconConfig = (ConfigVersion: string): MapIconConfig => ({ ConfigVersion, Categories: [], Rows: [] });
    let iconLoads: number;
    let iconVersions: string[];
    const iconTransport: MapIconConfigTransport = async () => {
      iconLoads++;
      return { status: 200, body: iconConfig(iconVersions.shift() ?? '9.9') };
    };

    beforeEach(() => {
      iconLoads = 0;
      iconVersions = [];
      MapIconConfigService.SetTransport(iconTransport);
    });

    it('is started and stopped with the map', async () => {
      iconVersions = ['1.0'];
      next(full(1000));
      CompanyMapContextService.Start();
      await tick(0);
      expect(iconLoads).toBe(1);
      expect(MapIconConfigService.VersionSnapshot).toBe('1.0');

      CompanyMapContextService.Stop();
      expect(MapIconConfigService.StatusSnapshot).toBe('idle');
      expect(MapIconConfigService.ConfigSnapshot).toBeUndefined();
    });

    it('sends the version it holds with incremental requests only', async () => {
      iconVersions = ['1.0'];
      next(full(1000, { IconConfigVersion: '1.0' }));
      CompanyMapContextService.Start();
      await tick(0);
      expect(calls[0]).toEqual({});   // a full request has no cursor and no version

      await tick(PERIOD);
      expect(calls[1]).toEqual({ DbLastUpdate: 1000, MemberSetHash: 'h1', IconConfigVersion: '1.0' });
      expect(iconLoads).toBe(1);      // the answer announced the version already held: no second load
    });

    it('loads the configuration again when an answer announces another version, and sends the new one next', async () => {
      iconVersions = ['1.0', '2.0'];
      next(full(1000, { IconConfigVersion: '1.0' }));
      next({ status: 200, body: { DbLastUpdate: 2000, IconConfigVersion: '2.0' } });   // only the icons changed
      CompanyMapContextService.Start();
      await tick(PERIOD);
      await tick(0);

      expect(iconLoads).toBe(2);
      expect(MapIconConfigService.VersionSnapshot).toBe('2.0');
      await tick(PERIOD);
      expect(calls[calls.length - 1]).toEqual({ DbLastUpdate: 2000, MemberSetHash: 'h1', IconConfigVersion: '2.0' });
    });

    it('stops the configuration when the server says the map is not available', async () => {
      iconVersions = ['1.0'];
      next({ status: 403 });
      CompanyMapContextService.Start();
      await tick(0);
      expect(CompanyMapContextService.StatusSnapshot).toBe('unavailable');
      expect(MapIconConfigService.StatusSnapshot).toBe('idle');
      expect(MapIconConfigService.ConfigSnapshot).toBeUndefined();
    });
  });
});

describe('weather alerts', () => {
  const alertRow = { Id: 1, ProviderId: 1, EventKindId: 2, LevelId: 2, SeverityId: 2, IsMarine: false, AreaVersion: 1, HasArea: true };

  it('sends the flags only when they say no, and asks for a full reload when they change', async () => {
    CompanyMapContextService.SetWeatherAlertOptions(true, true);
    next(full());
    CompanyMapContextService.Start();
    await jest.advanceTimersByTimeAsync(0);
    expect(calls[0].IncludeWeatherAlerts).toBeUndefined();
    expect(calls[0].IncludeMarine).toBeUndefined();
    next(full());
    CompanyMapContextService.SetWeatherAlertOptions(true, false);
    await jest.advanceTimersByTimeAsync(150);
    expect(calls[1].IncludeMarine).toBe(false);
    expect(calls[1].DbLastUpdate).toBeUndefined(); // a full reload
    next(full());
    CompanyMapContextService.SetWeatherAlertOptions(false, false);
    await jest.advanceTimersByTimeAsync(150);
    expect(calls[2].IncludeWeatherAlerts).toBe(false);
    CompanyMapContextService.Stop();
    CompanyMapContextService.SetWeatherAlertOptions(true, true);
  });

  it('publishes alerts and stays, notifies only the alerts group, and keeps identity when nothing changed', async () => {
    next(full(1000, { WeatherAlerts: [alertRow], WeatherAlertDevices: [{ Id: 100, WeatherAlertId: 1, GpsDeviceId: 10, EnteredDate: sec('2026-12-18T10:00:00Z') }] }));
    CompanyMapContextService.Start();
    await jest.advanceTimersByTimeAsync(0);
    expect(CompanyMapContextService.WeatherAlertsSnapshot.map((a) => a.Id)).toEqual([1]);
    expect(CompanyMapContextService.WeatherAlertDevicesSnapshot.map((s) => s.Id)).toEqual([100]);
    const before = CompanyMapContextService.WeatherAlertsSnapshot;
    let alertNotes = 0;
    const off = CompanyMapContextService.Subscribe('alerts', () => alertNotes++);
    next({ status: 200, body: { DbLastUpdate: 2000, RemovedWeatherAlertIds: [1] } });
    await jest.advanceTimersByTimeAsync(PERIOD);
    expect(alertNotes).toBe(1);
    expect(CompanyMapContextService.WeatherAlertsSnapshot).toEqual([]);
    expect(CompanyMapContextService.WeatherAlertDevicesSnapshot).toEqual([]);
    expect(CompanyMapContextService.WeatherAlertsSnapshot).not.toBe(before);
    off();
    CompanyMapContextService.Stop();
    expect(CompanyMapContextService.WeatherAlertsSnapshot).toEqual([]);
  });
});

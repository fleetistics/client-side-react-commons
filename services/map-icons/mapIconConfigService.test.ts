import type { MapIconConfig, MapIconConfigRow } from '@/client-side.Commons/dataLayer/model/map-icons/map-icon-config';
import { MapIconConfigService, type MapIconConfigTransportResult } from './mapIconConfigService';

const row = (IconId: number, Scope: string, Category: string, Kind?: string, State?: string): MapIconConfigRow => ({
  Scope, Category, Kind, State, IconId, ColorKey: 'blue', FileUrl: `http://media.test/map-icons/${IconId}.svg`, FileVersion: 1,
});
const config = (ConfigVersion: string, Rows: MapIconConfigRow[] = [row(1, 'platform', 'assets', undefined, 'idle')]): MapIconConfig => ({
  ConfigVersion, Categories: [{ Key: 'assets', IconSize: 32, AnchorX: 0.5, AnchorY: 0.5 }], Rows,
});
const ok = (c: MapIconConfig): MapIconConfigTransportResult => ({ status: 200, body: c });

let calls: number;
let answers: (() => Promise<MapIconConfigTransportResult>)[];
const next = (r: MapIconConfigTransportResult) => answers.push(async () => r);
/** An answer that arrives only when the test says so. */
function deferred() {
  let resolve!: (r: MapIconConfigTransportResult) => void;
  answers.push(() => new Promise<MapIconConfigTransportResult>((res) => { resolve = res; }));
  return (r: MapIconConfigTransportResult) => resolve(r);
}

beforeEach(() => {
  jest.useFakeTimers();
  calls = 0;
  answers = [];
  MapIconConfigService.SetTransport(async () => {
    calls++;
    const answer = answers.shift();
    return answer ? answer() : { status: 0 };
  });
});
afterEach(() => {
  MapIconConfigService.Stop();
  MapIconConfigService.SetTransport(undefined);
  jest.useRealTimers();
});

const tick = (ms: number) => jest.advanceTimersByTimeAsync(ms);

describe('MapIconConfigService', () => {
  it('loads when started and then holds the configuration, its version and a resolver', async () => {
    next(ok(config('1.0')));
    expect(MapIconConfigService.ResolverSnapshot('assets', 'truck', 'idle')).toBeNull(); // nothing before the first load
    expect(MapIconConfigService.VersionSnapshot).toBeUndefined();

    MapIconConfigService.Start();
    expect(MapIconConfigService.StatusSnapshot).toBe('loading');
    await tick(0);

    expect(calls).toBe(1);
    expect(MapIconConfigService.StatusSnapshot).toBe('ready');
    expect(MapIconConfigService.VersionSnapshot).toBe('1.0');
    expect(MapIconConfigService.ConfigSnapshot?.Categories[0].IconSize).toBe(32);
    expect(MapIconConfigService.ResolverSnapshot('assets', 'truck', 'idle')).toEqual({ row: expect.objectContaining({ IconId: 1 }), step: 7 });
  });

  it('does not load again for the version it holds, and loads again for another', async () => {
    next(ok(config('1.0')));
    next(ok(config('2.0', [row(2, 'company', 'assets', 'truck')])));
    MapIconConfigService.Start();
    await tick(0);
    const firstResolver = MapIconConfigService.ResolverSnapshot;

    MapIconConfigService.NoteServerVersion('1.0');
    MapIconConfigService.NoteServerVersion(undefined);
    MapIconConfigService.NoteServerVersion(null);
    MapIconConfigService.NoteServerVersion('');
    await tick(0);
    expect(calls).toBe(1);

    MapIconConfigService.NoteServerVersion('2.0');
    await tick(0);
    expect(calls).toBe(2);
    expect(MapIconConfigService.VersionSnapshot).toBe('2.0');
    expect(MapIconConfigService.ResolverSnapshot).not.toBe(firstResolver);
    expect(MapIconConfigService.ResolverSnapshot('assets', 'truck', 'moving')?.row.IconId).toBe(2);
  });

  it('keeps the same objects when a load brings the version it already holds', async () => {
    next(ok(config('1.0')));
    next(ok(config('1.0', [row(9, 'platform', 'assets')])));   // same version: the rows are not looked at
    MapIconConfigService.Start();
    await tick(0);
    const resolver = MapIconConfigService.ResolverSnapshot;
    const held = MapIconConfigService.ConfigSnapshot;
    let notified = 0;
    const off = MapIconConfigService.Subscribe('config', () => notified++);

    // a retry after a failure can land on the held version too; announce another version to force the call
    MapIconConfigService.NoteServerVersion('1.1');
    await tick(0);

    expect(calls).toBe(2);
    expect(MapIconConfigService.ResolverSnapshot).toBe(resolver);
    expect(MapIconConfigService.ConfigSnapshot).toBe(held);
    expect(notified).toBe(0);
    off();
  });

  it('answers a version announced during a load with one more load, never a pile of them', async () => {
    const finishFirst = deferred();
    next(ok(config('2.0')));
    MapIconConfigService.Start();
    await tick(0);
    MapIconConfigService.NoteServerVersion('2.0');
    MapIconConfigService.NoteServerVersion('2.0');
    expect(calls).toBe(1);   // still the first one, in flight

    finishFirst(ok(config('1.0')));
    await tick(0);

    expect(calls).toBe(2);   // one more for the announced version
    expect(MapIconConfigService.VersionSnapshot).toBe('2.0');
    await tick(60000);
    expect(calls).toBe(2);
  });

  it('does not load again when the running load already brings the announced version', async () => {
    const finishFirst = deferred();
    MapIconConfigService.Start();
    await tick(0);
    MapIconConfigService.NoteServerVersion('1.0');
    finishFirst(ok(config('1.0')));
    await tick(0);
    expect(calls).toBe(1);
  });

  it('retries a failed first load on its own with a growing delay, then settles', async () => {
    next({ status: 500 });
    next({ status: 0 });
    next(ok(config('1.0')));
    MapIconConfigService.Start();
    await tick(0);
    expect(MapIconConfigService.StatusSnapshot).toBe('error');
    expect(calls).toBe(1);

    await tick(14999);
    expect(calls).toBe(1);
    await tick(1);        // 15 s
    expect(calls).toBe(2);
    await tick(29999);
    expect(calls).toBe(2);
    await tick(1);        // then 30 s
    expect(calls).toBe(3);
    expect(MapIconConfigService.StatusSnapshot).toBe('ready');
    await tick(600000);
    expect(calls).toBe(3);   // nothing more once it has loaded
  });

  it('keeps what it holds when a later load fails, and an announced version cuts the retry short', async () => {
    next(ok(config('1.0')));
    next({ status: 503 });
    next(ok(config('2.0', [row(5, 'company', 'assets')])));
    MapIconConfigService.Start();
    await tick(0);

    MapIconConfigService.NoteServerVersion('2.0');
    await tick(0);
    expect(calls).toBe(2);
    expect(MapIconConfigService.StatusSnapshot).toBe('ready');   // the old configuration still draws
    expect(MapIconConfigService.VersionSnapshot).toBe('1.0');

    MapIconConfigService.NoteServerVersion('2.0');   // the context is plainly answering: do not wait for the timer
    await tick(0);
    expect(calls).toBe(3);
    expect(MapIconConfigService.VersionSnapshot).toBe('2.0');
    await tick(600000);
    expect(calls).toBe(3);   // the pending retry was cancelled
  });

  it('stops there on 403 or 410 and ignores announcements', async () => {
    next({ status: 403 });
    MapIconConfigService.Start();
    await tick(0);
    expect(MapIconConfigService.StatusSnapshot).toBe('unavailable');

    MapIconConfigService.NoteServerVersion('1.0');
    await tick(600000);
    expect(calls).toBe(1);

    MapIconConfigService.Stop();
    next({ status: 410 });
    MapIconConfigService.Start();
    await tick(0);
    expect(MapIconConfigService.StatusSnapshot).toBe('unavailable');
  });

  it('forgets everything on Stop, ignores a late answer, and works again after a Start', async () => {
    const late = deferred();
    MapIconConfigService.Start();
    await tick(0);
    MapIconConfigService.Stop();
    late(ok(config('1.0')));
    await tick(0);
    expect(MapIconConfigService.ConfigSnapshot).toBeUndefined();
    expect(MapIconConfigService.StatusSnapshot).toBe('idle');

    next(ok(config('3.0')));
    MapIconConfigService.Start();
    await tick(0);
    expect(MapIconConfigService.VersionSnapshot).toBe('3.0');
    MapIconConfigService.Stop();
    expect(MapIconConfigService.VersionSnapshot).toBeUndefined();
    expect(MapIconConfigService.ResolverSnapshot('assets', null, 'idle')).toBeNull();
  });

  it('ignores announcements while it is not started', async () => {
    MapIconConfigService.NoteServerVersion('1.0');
    await tick(0);
    expect(calls).toBe(0);
  });
});

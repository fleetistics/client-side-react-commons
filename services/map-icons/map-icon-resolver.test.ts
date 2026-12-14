import fixture from './MapIconResolution.fixture.json';
import { createMapIconResolver, type MapIconRowKey } from './map-icon-resolver';

// The fixture is the server's (server-side-base-api-server/tests/MapIconResolution.fixture.json); this copy must stay identical.
// Its rows are database rows with ids; the config the client gets has keys and a scope, so each case is translated the way the
// server's config endpoint does: a row of the input's company is `company`, a platform row is `platform`, and a row of any other
// company is never sent (so it is dropped here).
interface FixtureRow { id: number; companyId: number | null; categoryId: number; kindId: number | null; stateId: number | null }
interface FixtureCase {
  name: string;
  rows: FixtureRow[];
  input: { companyId: number | null; categoryId: number; kindId: number | null; stateId: number | null };
  expect: { id: number; step: number } | null;
}
type Row = MapIconRowKey & { Id: number };

const cases = fixture.cases as FixtureCase[];
const key = (prefix: string, id: number | null) => (id == null ? null : `${prefix}${id}`);

function resolveCase(c: FixtureCase) {
  const rows: Row[] = c.rows
    .filter((r) => r.companyId == null || r.companyId === c.input.companyId)
    .map((r) => ({
      Id: r.id,
      Scope: r.companyId == null ? 'platform' : 'company',
      Category: `c${r.categoryId}`,
      Kind: key('k', r.kindId),
      State: key('s', r.stateId),
    }));
  const hit = createMapIconResolver(rows)(`c${c.input.categoryId}`, key('k', c.input.kindId), key('s', c.input.stateId));
  return hit ? { id: hit.row.Id, step: hit.step } : null;
}

describe('createMapIconResolver: the shared fixture', () => {
  it.each(cases.map((c) => [c.name, c] as const))('%s', (_name, c) => {
    expect(resolveCase(c)).toEqual(c.expect);
  });

  it('has the cases it is meant to have: every step of the chain and a no-match', () => {
    expect(cases.length).toBeGreaterThanOrEqual(16);
    const steps = new Set(cases.map((c) => c.expect?.step ?? 0));
    for (const step of [0, 1, 2, 3, 4, 5, 6, 7, 8]) expect(steps.has(step)).toBe(true);
  });
});

describe('createMapIconResolver: what the config adds to the fixture', () => {
  const row = (Id: number, Scope: string, Kind?: string | null, State?: string | null, Category = 'assets'): Row => ({ Id, Scope, Category, Kind, State });

  it('treats a kind or state that no row names like none', () => {
    const resolve = createMapIconResolver([row(1, 'platform', null, 'idle'), row(2, 'platform', null, null)]);
    expect(resolve('assets', 'zeppelin', 'idle')).toEqual({ row: expect.objectContaining({ Id: 1 }), step: 7 });
    expect(resolve('assets', null, 'idle')).toEqual({ row: expect.objectContaining({ Id: 1 }), step: 7 });
    expect(resolve('assets', 'zeppelin', 'flying')).toEqual({ row: expect.objectContaining({ Id: 2 }), step: 8 });
    expect(resolve('assets', undefined, undefined)).toEqual({ row: expect.objectContaining({ Id: 2 }), step: 8 });
  });

  it('keeps the categories apart', () => {
    const resolve = createMapIconResolver([row(1, 'platform', null, null, 'weather'), row(2, 'platform', null, null, 'assets')]);
    expect(resolve('asset_alert', 'low_battery', null)).toBeNull();
    expect(resolve('weather')?.row.Id).toBe(1);
    expect(resolve('assets')?.row.Id).toBe(2);
  });

  it('lets a company row of the category alone beat every platform row', () => {
    const resolve = createMapIconResolver([row(1, 'platform', 'truck', 'idle'), row(2, 'company', null, null)]);
    expect(resolve('assets', 'truck', 'idle')).toEqual({ row: expect.objectContaining({ Id: 2 }), step: 4 });
  });

  it('does not mix a kind row with a state when the row is kind only', () => {
    // a row for kind truck and no state answers a truck in any state, but never a van
    const resolve = createMapIconResolver([row(1, 'company', 'truck', null)]);
    expect(resolve('assets', 'truck', 'moving')?.step).toBe(2);
    expect(resolve('assets', 'truck', null)?.step).toBe(2);
    expect(resolve('assets', 'van', 'moving')).toBeNull();
  });

  it('keeps the first of two rows for one slot and answers an empty config with nothing', () => {
    const resolve = createMapIconResolver([row(1, 'platform', 'bus', 'parked'), row(2, 'platform', 'bus', 'parked')]);
    expect(resolve('assets', 'bus', 'parked')?.row.Id).toBe(1);
    expect(createMapIconResolver([])('assets', 'bus', 'parked')).toBeNull();
  });

  it('answers many lookups from the index without scanning (500 markers)', () => {
    const rows: Row[] = [];
    for (let k = 0; k < 10; k++) for (let s = 0; s < 4; s++) rows.push(row(rows.length + 1, k % 2 ? 'company' : 'platform', `k${k}`, `s${s}`));
    const resolve = createMapIconResolver(rows);
    const started = performance.now();
    let hits = 0;
    for (let i = 0; i < 500; i++) if (resolve('assets', `k${i % 10}`, `s${i % 4}`)) hits++;
    expect(hits).toBe(500);
    expect(performance.now() - started).toBeLessThan(100);
  });
});

import { MapAssetType } from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import { MapIconAlertKind, MapIconCategoryKey, mapIconAlertKindsOf, mapIconKindOf, mapIconSlotOf, weatherIconKeys } from './map-icon-keys';
import { createMapIconResolver } from './map-icon-resolver';

describe('mapIconKindOf', () => {
  it('names every asset type with the key of the server catalog', () => {
    const keys = Object.values(MapAssetType).map((id) => mapIconKindOf({ Kind: 'device', AssetTypeId: id }));
    expect(keys).toEqual(['phone', 'car', 'pickup', 'truck', 'van', 'bus', 'motorcycle', 'trailer', 'equipment', 'other']);
  });

  it("gives a user's phone the phone kind, whatever its asset type says", () => {
    expect(mapIconKindOf({ Kind: 'user' })).toBe('phone');
    expect(mapIconKindOf({ Kind: 'user', AssetTypeId: MapAssetType.Car })).toBe('phone');
  });

  it('gives null for no asset type or one this client does not know', () => {
    expect(mapIconKindOf({ Kind: 'device' })).toBeNull();
    expect(mapIconKindOf({ Kind: 'device', AssetTypeId: 99 })).toBeNull();
    expect(mapIconKindOf({ Kind: 'device', AssetTypeId: 0 })).toBeNull();
  });
});

describe('mapIconSlotOf', () => {
  it('is the assets category with the item kind and the state', () => {
    expect(mapIconSlotOf({ Kind: 'device', AssetTypeId: MapAssetType.Truck }, 'idle')).toEqual({ category: 'assets', kind: 'truck', state: 'idle' });
    expect(mapIconSlotOf({ Kind: 'device' }, 'offline')).toEqual({ category: MapIconCategoryKey.Assets, kind: null, state: 'offline' });
  });
});

describe('mapIconAlertKindsOf', () => {
  it('lists the alerts most important first', () => {
    expect(mapIconAlertKindsOf(2)).toEqual(['engine_fault']);
    expect(mapIconAlertKindsOf(1)).toEqual(['low_battery']);
    expect(mapIconAlertKindsOf(1 | 2)).toEqual([MapIconAlertKind.EngineFault, MapIconAlertKind.LowBattery]);
  });

  it('ignores the stale-position bit and unknown bits, and nothing set', () => {
    expect(mapIconAlertKindsOf(4)).toEqual([]);
    expect(mapIconAlertKindsOf(4 | 8 | 16 | 1)).toEqual(['low_battery']);
    expect(mapIconAlertKindsOf(0)).toEqual([]);
    expect(mapIconAlertKindsOf(undefined)).toEqual([]);
  });
});

describe('weatherIconKeys', () => {
  const refs = {
    Kinds: [{ Id: 1, MapIconKindKey: 'wx_tornado' }, { Id: 19 }, { Id: 20, MapIconKindKey: null }],
    Levels: [{ Id: 2, MapIconStateKey: 'warning' }, { Id: 4, MapIconStateKey: 'advisory' }],
  };

  it('names the weather category, the kind key and the level (state) key from the refs', () => {
    expect(weatherIconKeys({ EventKindId: 1, LevelId: 2 }, refs)).toEqual({ category: 'weather', kind: 'wx_tornado', state: 'warning' });
  });
  it('has no kind when the server sent none (absent or null), and no state for a level it does not know', () => {
    expect(weatherIconKeys({ EventKindId: 19, LevelId: 4 }, refs)).toEqual({ category: 'weather', kind: null, state: 'advisory' });
    expect(weatherIconKeys({ EventKindId: 20, LevelId: 4 }, refs).kind).toBeNull();
    expect(weatherIconKeys({ EventKindId: 1, LevelId: 99 }, refs)).toEqual({ category: 'weather', kind: 'wx_tornado', state: null });
    expect(weatherIconKeys({ EventKindId: 77, LevelId: 2 }, refs).kind).toBeNull();
  });
  it('has neither while the refs are not loaded, which the resolver answers like any unknown slot', () => {
    expect(weatherIconKeys({ EventKindId: 1, LevelId: 2 }, undefined)).toEqual({ category: 'weather', kind: null, state: null });
  });
  it('resolves through the platform rows: exact slot, then the level row, then the category row, and nothing when there are none', () => {
    const rows = [
      { Scope: 'platform', Category: 'weather', Kind: 'wx_tornado', State: 'warning', n: 'exact' },
      { Scope: 'platform', Category: 'weather', Kind: null, State: 'advisory', n: 'level' },
      { Scope: 'platform', Category: 'weather', Kind: null, State: null, n: 'category' },
    ];
    const resolve = createMapIconResolver(rows);
    const of = (alert: { EventKindId: number; LevelId: number }) => { const k = weatherIconKeys(alert, refs); return resolve(k.category, k.kind, k.state)?.row.n; };
    expect(of({ EventKindId: 1, LevelId: 2 })).toBe('exact');
    expect(of({ EventKindId: 19, LevelId: 4 })).toBe('level');
    expect(of({ EventKindId: 77, LevelId: 99 })).toBe('category');
    expect(createMapIconResolver([])('weather', 'wx_tornado', 'warning')).toBeNull();
  });
});

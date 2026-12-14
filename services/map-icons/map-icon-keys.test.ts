import { MapAssetType } from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import { MapIconAlertKind, MapIconCategoryKey, mapIconAlertKindsOf, mapIconKindOf, mapIconSlotOf } from './map-icon-keys';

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

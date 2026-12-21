// The keys the icon configuration is addressed by: which category, kind and state a thing on the map has
// (companyMapIcons_spec.md sections 4 and 5). The keys are the server's catalog keys (`map_icon_category`, `map_icon_kind`,
// `map_icon_state`); the resolver (map-icon-resolver.ts) looks rows up by them.
import { MapAssetType } from '@/client-side.Commons/dataLayer/model/company-map/company-map-const';
import type { CompanyMapItem } from '@/client-side.Commons/services/company-map/company-map-context';

/** `map_icon_category.Key`: what an icon is about. Each category has its own icon size and anchor in the config. */
export const MapIconCategoryKey = {
  /** The marker of a fleet device or a phone. */
  Assets: 'assets',
  /** The badge above an asset's marker for a problem (low battery, engine fault). */
  AssetAlert: 'asset_alert',
  Weather: 'weather',
} as const;

/** `map_icon_state.Key` of the assets category: the same four states as the map's legend (`ItemState`). */
export type MapIconStateKey = 'moving' | 'idle' | 'parked' | 'offline';

/** `map_icon_kind.Key` of the asset alert category, in the order of importance (the first one is the badge, the rest only count). */
export const MapIconAlertKind = {
  EngineFault: 'engine_fault',
  LowBattery: 'low_battery',
} as const;

/** `GpsDeviceWarning` bits of the server (WarningFlags). */
const WARNING_LOW_BATTERY = 1;
const WARNING_ENGINE_FAULT = 2;

/** `map_icon_kind.Key` of the assets category by the device's asset type; the ids equal `GpsAssetType` and the kind ids of the server. */
const KIND_BY_ASSET_TYPE: Record<number, string> = {
  [MapAssetType.Phone]: 'phone',
  [MapAssetType.Car]: 'car',
  [MapAssetType.Pickup]: 'pickup',
  [MapAssetType.Truck]: 'truck',
  [MapAssetType.Van]: 'van',
  [MapAssetType.Bus]: 'bus',
  [MapAssetType.Motorcycle]: 'motorcycle',
  [MapAssetType.Trailer]: 'trailer',
  [MapAssetType.Equipment]: 'equipment',
  [MapAssetType.Other]: 'other',
};

/**
 * The kind of an item: `phone` for the phone of a user (whatever its asset type says), else the key of its asset type, or null
 * when it has none or the server sends one this client does not know. Null is fine: the resolver then uses the state-only rows.
 */
export function mapIconKindOf(item: Pick<CompanyMapItem, 'Kind' | 'AssetTypeId'>): string | null {
  if (item.Kind === 'user') return KIND_BY_ASSET_TYPE[MapAssetType.Phone];
  return item.AssetTypeId === undefined ? null : (KIND_BY_ASSET_TYPE[item.AssetTypeId] ?? null);
}

/** What to look up for an item's marker: always the assets category, the item's kind and its state. */
export function mapIconSlotOf(
  item: Pick<CompanyMapItem, 'Kind' | 'AssetTypeId'>,
  state: MapIconStateKey,
): { category: typeof MapIconCategoryKey.Assets; kind: string | null; state: MapIconStateKey } {
  return { category: MapIconCategoryKey.Assets, kind: mapIconKindOf(item), state };
}

/**
 * The alert kinds set in a device's `WarningFlags`, most important first. Unknown bits and "no recent position" (which the
 * state already shows as offline) are ignored. An alert has no state: look it up as category `asset_alert`, this kind, no state.
 */
export function mapIconAlertKindsOf(warningFlags: number | undefined): string[] {
  const out: string[] = [];
  if (!warningFlags) return out;
  if (warningFlags & WARNING_ENGINE_FAULT) out.push(MapIconAlertKind.EngineFault);
  if (warningFlags & WARNING_LOW_BATTERY) out.push(MapIconAlertKind.LowBattery);
  return out;
}

/** What `weatherIconKeys` needs of the server's refs (GET /api/weather-alerts/refs). */
export type WeatherIconRefs = {
  Kinds: readonly { Id: number; MapIconKindKey?: string | null }[];
  Levels: readonly { Id: number; MapIconStateKey?: string | null }[];
};

/**
 * What to look up for a weather alert's marker: category `weather`, the key of the alert's kind and the key of its level (the state). Either is null
 * when the refs are not loaded yet, or the server has no icon kind or state for it; the resolver then uses the level or category rows, and finds nothing
 * at all while the pack or the seed is missing (the caller then draws the round marker).
 */
export function weatherIconKeys(
  alert: { EventKindId: number; LevelId: number },
  refs: WeatherIconRefs | undefined,
): { category: typeof MapIconCategoryKey.Weather; kind: string | null; state: string | null } {
  return {
    category: MapIconCategoryKey.Weather,
    kind: refs?.Kinds.find((k) => k.Id === alert.EventKindId)?.MapIconKindKey || null,
    state: refs?.Levels.find((l) => l.Id === alert.LevelId)?.MapIconStateKey || null,
  };
}

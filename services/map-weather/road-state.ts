// Pure: the road chip class of a vehicle for Road Conditions (client spec section 7). The thresholds are constants here,
// in this one file (open point 2 of the spec: to be confirmed with the customer).
import type { MapWeatherRoadItem } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';

/** The provider's road state for a black ice warning. */
export const ROAD_STATE_BLACK_ICE = 16;
/** At or below this road surface temperature (°C) the road is "Freezing". */
export const FREEZING_AT_OR_BELOW_C = 0;
/** Above freezing and at or below this (°C) the road is "Near freezing". */
export const NEAR_FREEZING_AT_OR_BELOW_C = 3;

export type RoadChip = 'black-ice' | 'freezing' | 'near-freezing';

export const ROAD_CHIP_TEXT: Record<RoadChip, string> = {
  'black-ice': 'Black ice',
  freezing: 'Freezing',
  'near-freezing': 'Near freezing',
};

/** Ring and legend colours of the chips. */
export const ROAD_CHIP_COLOR: Record<RoadChip, string> = {
  'black-ice': '#dc2626',
  freezing: '#2563eb',
  'near-freezing': '#7dd3fc',
};

/** Colours of the alert levels 1 to 4 (green, yellow, orange, red); level 0 (unknown) is grey. */
export const ALERT_LEVEL_COLOR: Record<number, string> = { 0: '#94a3b8', 1: '#16a34a', 2: '#eab308', 3: '#f97316', 4: '#dc2626' };

/** The chip of a vehicle, or null when it is not at risk or the road values are missing. Black ice comes first. */
export function roadChipOf(item: Pick<MapWeatherRoadItem, 'RoadState' | 'RoadTempC'>): RoadChip | null {
  if (item.RoadState === ROAD_STATE_BLACK_ICE) return 'black-ice';
  const t = item.RoadTempC;
  if (t === undefined || t === null || !Number.isFinite(t)) return null;
  if (t <= FREEZING_AT_OR_BELOW_C) return 'freezing';
  if (t <= NEAR_FREEZING_AT_OR_BELOW_C) return 'near-freezing';
  return null;
}

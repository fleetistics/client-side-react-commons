import type { MapWeatherLayer } from '../../dataLayer/model/map-weather/map-weather';

/** The two views of the map's weather (client plan v2, P1): Weather is free and shows radar only; Weather Pro shows everything. */
export type WeatherView = 'free' | 'pro';

/** The layer's tier. A server that does not send `Tier` (v1) is read as: the tiles layer (radar) is free, every other layer is pro. */
export function tierOf(layer: MapWeatherLayer): 'free' | 'pro' {
  return layer.Tier ?? (layer.Kind === 'tiles' ? 'free' : 'pro');
}

/** The layers a view offers, in the server's order. */
export function layersForView(view: WeatherView, layers: readonly MapWeatherLayer[]): MapWeatherLayer[] {
  return view === 'free' ? layers.filter((l) => tierOf(l) === 'free') : [...layers];
}

/** The radar layer of the list: the free view's only layer. */
export function radarLayerOf(layers: readonly MapWeatherLayer[] | undefined): MapWeatherLayer | undefined {
  return layers?.find((l) => l.Kind === 'tiles');
}

/** The chosen keys as layers, in the order the user switched them on; keys the server no longer lists are dropped; a layer the view does not offer is dropped. */
export function activeLayers(keys: readonly string[], view: WeatherView, layers: readonly MapWeatherLayer[] | undefined): MapWeatherLayer[] {
  if (!layers) return [];
  const offered = new Map(layersForView(view, layers).map((l) => [l.Key, l]));
  const seen = new Set<string>();
  const out: MapWeatherLayer[] = [];
  for (const key of keys) {
    const layer = offered.get(key);
    if (layer && !seen.has(key)) {
      seen.add(key);
      out.push(layer);
    }
  }
  return out;
}

/** The keys after a chip is clicked: switched on at the end, or off. */
export function toggleKey(keys: readonly string[], key: string): string[] {
  return keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key];
}

/**
 * Drawing order (client plan v2, P2): colour layers (fields, tiles) first, in the order they were switched on, under everything; then the wind arrows;
 * then the road rings. The vehicles are above all of them.
 */
export type DrawClass = 'colour' | 'arrows' | 'rings';
export function drawClassOf(layer: MapWeatherLayer): DrawClass {
  if (layer.Kind === 'vehicles') return 'rings';
  if (layer.Kind === 'field' && layer.Field?.Variable === 'wind-direction') return 'arrows';
  return 'colour';
}

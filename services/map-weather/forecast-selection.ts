import { coordinatesText } from './coordinates';
import type { WeatherView } from './weather-view';

/**
 * What the forecast panels are about: every asset (the company's place, else the map centre), one vehicle, or a place picked in the search box or from the
 * saved places (Weather Pro only; Free only flies there and drops a pin). `label` is what the header says; `zoom` is a saved place's own zoom.
 */
export type ForecastSelection = { kind: 'all' } | { kind: 'device'; id: number } | { kind: 'place'; lat: number; lon: number; label?: string; zoom?: number };

type Pickable = { Id: number; Label: string };

/**
 * The selection the panels use. Free is always one vehicle: the chosen one, else the first by name (undefined when there are none). Pro defaults to
 * All assets. A vehicle that has left the map falls back to the view's default, as a selected item that leaves closes its card.
 */
export function resolveSelection(chosen: ForecastSelection | undefined, view: WeatherView, items: readonly Pickable[]): ForecastSelection | undefined {
  if (chosen?.kind === 'device' && items.some((i) => i.Id === chosen.id)) return chosen;
  // A picked place drives the forecast in Pro only; Free keeps its vehicle (the place is just a pin on the map there).
  if (chosen?.kind === 'place' && view === 'pro') return chosen;
  if (view === 'pro') return { kind: 'all' };
  const first = [...items].sort((a, b) => a.Label.localeCompare(b.Label))[0];
  return first ? { kind: 'device', id: first.Id } : undefined;
}

/** The label of a selection for the sub-line and the pickers. */
export function selectionLabel(selection: ForecastSelection, items: readonly Pickable[], fallbackCentre = false): string {
  if (selection.kind === 'all') return fallbackCentre ? 'Map centre' : 'All assets';
  if (selection.kind === 'place') return selection.label?.trim() || coordinatesText(selection.lat, selection.lon);
  return items.find((i) => i.Id === selection.id)?.Label ?? 'Vehicle';
}

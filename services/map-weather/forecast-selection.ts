import type { WeatherView } from './weather-view';

/** What the forecast panels are about: every asset (the company's place, else the map centre) or one vehicle. A place from search comes with geocoding. */
export type ForecastSelection = { kind: 'all' } | { kind: 'device'; id: number };

type Pickable = { Id: number; Label: string };

/**
 * The selection the panels use. Free is always one vehicle: the chosen one, else the first by name (undefined when there are none). Pro defaults to
 * All assets. A vehicle that has left the map falls back to the view's default, as a selected item that leaves closes its card.
 */
export function resolveSelection(chosen: ForecastSelection | undefined, view: WeatherView, items: readonly Pickable[]): ForecastSelection | undefined {
  if (chosen?.kind === 'device' && items.some((i) => i.Id === chosen.id)) return chosen;
  if (view === 'pro') return { kind: 'all' };
  const first = [...items].sort((a, b) => a.Label.localeCompare(b.Label))[0];
  return first ? { kind: 'device', id: first.Id } : undefined;
}

/** The label of a selection for the sub-line and the pickers. */
export function selectionLabel(selection: ForecastSelection, items: readonly Pickable[], fallbackCentre = false): string {
  if (selection.kind === 'all') return fallbackCentre ? 'Map centre' : 'All assets';
  return items.find((i) => i.Id === selection.id)?.Label ?? 'Vehicle';
}

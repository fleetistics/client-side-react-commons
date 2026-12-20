// Pure: the colour table and legend ticks of a layer from its ColorStops (client spec section 8), as MF5's makeSpec.
import type { MapWeatherColorStop, MapWeatherQuantity } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';
import type { UnitSystem } from '@/client-side.Commons/migration/common/units/units';
import { weatherUnit } from './weather-units';

export const LUT_SIZE = 1024;

export type Rgba = [number, number, number, number];

/** "#rrggbb", "#rgb", "rgb(r,g,b)" or "rgba(r,g,b,a)" with a from 0 to 1. */
export function parseCssColor(text: string): Rgba {
  const s = text.trim();
  if (s.startsWith('#')) {
    const hex = s.length === 4 ? [...s.slice(1)].map((c) => c + c).join('') : s.slice(1);
    return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16), 1];
  }
  const m = /^rgba?\(([^)]+)\)$/i.exec(s);
  if (!m) throw new Error('Unknown colour ' + text);
  const p = m[1].split(',').map((e) => parseFloat(e));
  if (p.length < 3 || p.some(Number.isNaN)) throw new Error('Unknown colour ' + text);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
}

/** lut holds RGBA (alpha 0..255) for LUT_SIZE values evenly spread from lo to hi. */
export type ColorTable = { lo: number; hi: number; lut: Uint8ClampedArray };

/** Linear between stops; below the first stop the first colour, above the last the last. Stops must be sorted by value. */
export function buildColorTable(stops: MapWeatherColorStop[], size = LUT_SIZE): ColorTable {
  if (stops.length < 2) throw new Error('A colour table needs at least two stops');
  const parsed = stops.map(([v, c]) => ({ v, c: parseCssColor(c) }));
  const lo = parsed[0].v;
  const hi = parsed[parsed.length - 1].v;
  const lut = new Uint8ClampedArray(size * 4);
  let k = 1;
  for (let i = 0; i < size; i++) {
    const v = lo + (i / (size - 1)) * (hi - lo);
    while (k < parsed.length - 1 && v > parsed[k].v) k++;
    const a = parsed[k - 1];
    const b = parsed[k];
    const f = b.v === a.v ? 1 : Math.min(1, Math.max(0, (v - a.v) / (b.v - a.v)));
    for (let j = 0; j < 3; j++) lut[i * 4 + j] = Math.round(a.c[j] + (b.c[j] - a.c[j]) * f);
    lut[i * 4 + 3] = Math.round((a.c[3] + (b.c[3] - a.c[3]) * f) * 255);
  }
  return { lo, hi, lut };
}

/** The index of a value in the table, clamped to its ends. NaN (no data) gives -1. */
export function lutIndex(table: ColorTable, value: number): number {
  if (Number.isNaN(value)) return -1;
  const f = (value - table.lo) / (table.hi - table.lo);
  return Math.min(LUT_SIZE - 1, Math.max(0, Math.round(f * (LUT_SIZE - 1))));
}

export type LegendTick = {
  /** Position along the bar, 0 (first stop) to 1 (last). */
  fraction: number;
  /** The text, in the user's unit, e.g. "34 °F". */
  text: string;
};

const NICE_STEPS = [1, 2, 2.5, 5];

/** A round step (1, 2, 2.5, 5 times a power of ten) so that about `target` steps fit in `span`. */
export function niceStep(span: number, target: number): number {
  const raw = span / Math.max(1, target);
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of NICE_STEPS) if (m * pow >= raw) return m * pow;
  return 10 * pow;
}

/**
 * 4 to 6 ticks in the user's unit, at round numbers of that unit, positioned along the bar of base values. A layer whose bar is
 * very short (a single range with fewer than 4 round values) gets its two ends.
 */
export function legendTicks(stops: MapWeatherColorStop[], quantity: MapWeatherQuantity, system: UnitSystem): LegendTick[] {
  const unit = weatherUnit(quantity, system);
  const baseLo = stops[0][0];
  const baseHi = stops[stops.length - 1][0];
  const a = unit.toDisplay(baseLo);
  const b = unit.toDisplay(baseHi);
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const span = hi - lo;
  if (!(span > 0)) return [];
  let step = niceStep(span, 5);
  const count = (s: number) => Math.floor(hi / s + 1e-9) - Math.ceil(lo / s - 1e-9) + 1;
  // Fewer than 4 ticks: halve the step once; more than 6: double it. A percentage bar is read in quarters (0, 25, 50, 75, 100): its labels are wide.
  if (unit.label === '%') step = 25;
  else if (count(step) < 4) step = niceStep(step, 2.2);
  else if (count(step) > 6) step = niceStep(step * 2, 1.0001);
  // The digits the step needs, not the unit's usual ones: a bar in steps of 20 reads "20 in", not "20.0 in".
  let decimals = 0;
  while (decimals < 3 && Math.abs(step * 10 ** decimals - Math.round(step * 10 ** decimals)) > 1e-9) decimals++;
  const ticks: LegendTick[] = [];
  for (let d = Math.ceil(lo / step - 1e-9) * step; d <= hi + step * 1e-9; d += step) {
    const value = Math.abs(d) < step * 1e-9 ? 0 : d;
    const base = unit.fromDisplay(value);
    ticks.push({ fraction: (base - baseLo) / (baseHi - baseLo), text: `${value.toFixed(decimals)} ${unit.label}` });
  }
  return ticks;
}

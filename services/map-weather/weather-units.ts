// Pure: the base unit of a weather quantity to the user's unit (client spec section 8). Every conversion is linear
// (display = base * factor + shift), so a colour-bar tick can be put back to the base value with `fromDisplay`.
import type { MapWeatherQuantity } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';
import type { UnitSystem } from '@/client-side.Commons/migration/common/units/units';
import { compassPoint, windFromDegrees, windSpeed } from './weather-field';

export type WeatherUnit = {
  /** "°F", "mph" ... */
  label: string;
  toDisplay: (base: number) => number;
  fromDisplay: (display: number) => number;
  /** Digits after the point for a value of this unit. */
  decimals: number;
};

const linear = (label: string, factor: number, shift: number, decimals: number): WeatherUnit => ({
  label,
  toDisplay: (base) => base * factor + shift,
  fromDisplay: (display) => (display - shift) / factor,
  decimals,
});

const MM_PER_INCH = 25.4;
const INCHES_PER_METRE = 39.37007874;
const KMH_PER_MS = 3.6;
const MPH_PER_MS = 2.2369362921;

/** The unit a quantity is shown in. Radar reflectivity has no readable unit (the legend says light to heavy) and stays dBZ. */
export function weatherUnit(quantity: MapWeatherQuantity, system: UnitSystem): WeatherUnit {
  const metric = system === 'Metric';
  switch (quantity) {
    case 'temperature':
    case 'road-surface-temperature':
      return metric ? linear('°C', 1, 0, 0) : linear('°F', 9 / 5, 32, 0);
    case 'precipitation-amount':
      return metric ? linear('mm', 1, 0, 1) : linear('in', 1 / MM_PER_INCH, 0, 2);
    case 'precipitation-rate':
      return metric ? linear('mm/h', 1, 0, 1) : linear('in/h', 1 / MM_PER_INCH, 0, 2);
    case 'snow-depth':
      return metric ? linear('cm', 100, 0, 0) : linear('in', INCHES_PER_METRE, 0, 1);
    case 'wind-speed':
      return metric ? linear('km/h', KMH_PER_MS, 0, 0) : linear('mph', MPH_PER_MS, 0, 0);
    case 'radar-reflectivity':
      return linear('dBZ', 1, 0, 0);
    case 'cloud-cover':
      return linear('%', 1, 0, 0);
  }
}

/** "34 °F", "0.35 in/h"; a tiny negative that rounds to zero is written without the minus. */
export function formatWeatherValue(quantity: MapWeatherQuantity, base: number, system: UnitSystem): string {
  const unit = weatherUnit(quantity, system);
  const text = unit.toDisplay(base).toFixed(unit.decimals);
  return `${/^-0(\.0+)?$/.test(text) ? text.slice(1) : text} ${unit.label}`;
}

/** The readout text of a wind sample: "NW 12 mph" (the direction the wind comes from); "Calm" below 0.3 m/s. */
export function formatWind(u: number, v: number, system: UnitSystem): string {
  const speed = windSpeed(u, v);
  if (speed < 0.3) return 'Calm';
  return `${compassPoint(windFromDegrees(u, v))} ${formatWeatherValue('wind-speed', speed, system)}`;
}

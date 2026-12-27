import type { MapWeatherForecast, MapWeatherForecastHour } from '../../dataLayer/model/map-weather/map-weather';
import type { UnitSystem } from '../../migration/common/units/units';
import { compassPoint } from './weather-field';
import { formatWeatherValue, weatherUnit } from './weather-units';

// Pure: the forecast answer (metric) turned into what the panels show (client plan v2, P4). Text is US English with a 12-hour clock like the prototype's
// shared/format.ts; `timeZone` is the place's own zone (the forecast's Timezone), so "Today" and the hours are the place's, not the browser's.

export type Glyph = 'clear-day' | 'clear-night' | 'partly-day' | 'partly-night' | 'cloudy' | 'overcast' | 'drizzle' | 'rain' | 'thunder' | 'snow' | 'sleet' | 'fog' | 'wind' | 'unknown';

/** The icon family of an OpenWeather condition id. `night` (from the icon code's last letter) picks the moon for clear and partly cloudy. */
export function glyphOf(conditionId: number | null | undefined, night = false): Glyph {
  const id = conditionId ?? 0;
  if (id >= 200 && id < 300) return 'thunder';
  if (id >= 300 && id < 400) return 'drizzle';
  if (id === 511 || (id >= 611 && id <= 616)) return 'sleet';
  if (id >= 500 && id < 600) return 'rain';
  if (id >= 600 && id < 700) return 'snow';
  if (id === 771 || id === 781) return 'wind';
  if (id >= 700 && id < 800) return 'fog';
  if (id === 800) return night ? 'clear-night' : 'clear-day';
  if (id === 801 || id === 802) return night ? 'partly-night' : 'partly-day';
  if (id === 803) return 'cloudy';
  if (id === 804) return 'overcast';
  return 'unknown';
}

/** Whether an OpenWeather icon code ("10n") is a night icon. */
export const isNightIcon = (icon: string | null | undefined): boolean => !!icon && icon.endsWith('n');

const num = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

/** "34 °F"; "—" when the provider sent nothing. */
export const tempText = (c: number | null | undefined, system: UnitSystem): string => (num(c) ? formatWeatherValue('temperature', c, system) : '—');

/** "12 mph NW" (the direction the wind comes from); "—" without a speed. */
export function windText(ms: number | null | undefined, directionDeg: number | null | undefined, system: UnitSystem): string {
  if (!num(ms)) return '—';
  const speed = formatWeatherValue('wind-speed', ms, system);
  return num(directionDeg) ? `${speed} ${compassPoint(directionDeg)}` : speed;
}

/** "40%". The provider's 0..1. */
export const percentText = (p: number | null | undefined): string => (num(p) ? `${Math.round(p * 100)}%` : '—');

/** Visibility in km or miles ("6.2 mi", "10 km"). */
export function visibilityText(m: number | null | undefined, system: UnitSystem): string {
  if (!num(m)) return '—';
  return system === 'Metric' ? `${Math.round(m / 100) / 10} km` : `${Math.round((m / 1609.344) * 10) / 10} mi`;
}

/** Rain or snow of a period: "0.4 in" / "6 mm"; empty when there is none. */
export function precipText(mm: number | null | undefined, system: UnitSystem): string {
  return num(mm) && mm >= 0.05 ? formatWeatherValue('precipitation-amount', mm, system) : '';
}

/** Rain and snow of one hour (mm/h in the data) as one short text, rain first; empty when dry. */
export function hourPrecipText(hour: MapWeatherForecastHour, system: UnitSystem): string {
  const unit = weatherUnit('precipitation-rate', system);
  const part = (mm: number | null | undefined, label: string) => (num(mm) && mm >= 0.05 ? `${label} ${unit.toDisplay(mm).toFixed(unit.decimals)} ${unit.label}` : '');
  return [part(hour.RainMmH, 'Rain'), part(hour.SnowMmH, 'Snow')].filter(Boolean).join(' · ');
}

const inZone = (unixSec: number, options: Intl.DateTimeFormatOptions, timeZone?: string): string => new Date(unixSec * 1000).toLocaleString('en-US', { ...options, timeZone: timeZone || undefined });

/** "2 PM" */
export const hourLabel = (unixSec: number, timeZone?: string): string => inZone(unixSec, { hour: 'numeric' }, timeZone);

/** "Today", "Tomorrow", then "Sat, Dec 20" in the place's zone. */
export function dayLabel(unixSec: number, index: number, timeZone?: string): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  return inZone(unixSec, { weekday: 'short', month: 'short', day: 'numeric' }, timeZone);
}

/** The first `count` hours from the current one (the provider's hourly list starts at the current hour; older entries are dropped defensively). */
export function nextHours(forecast: MapWeatherForecast, nowSec: number, count: number): MapWeatherForecastHour[] {
  return forecast.Hourly.filter((h) => h.Time + 3600 > nowSec).slice(0, count);
}

/** The hours of the Pro 24-hour strip: the current hour and the 23 after. */
export const next24Hours = (forecast: MapWeatherForecast, nowSec: number): MapWeatherForecastHour[] => nextHours(forecast, nowSec, 24);

/**
 * "Rain starting in 12 min" / "Raining now, ending in 20 min" / "Raining for the next hour"; undefined when the next hour is dry or there is no minute data
 * (client plan v2, P4: an addition to the prototype). A minute counts as wet at 0.1 mm/h or more; the last minute of data is the end of the hour.
 */
export function rainSoonText(minutely: MapWeatherForecast['Minutely'], nowSec: number): string | undefined {
  if (!minutely || minutely.length === 0) return undefined;
  const wet = (m: { PrecipitationMmH: number }) => m.PrecipitationMmH >= 0.1;
  const future = minutely.filter((m) => m.Time + 60 > nowSec);
  if (future.length === 0) return undefined;
  const minutesFrom = (time: number) => Math.max(0, Math.round((time - nowSec) / 60));
  if (wet(future[0])) {
    const dry = future.find((m) => !wet(m));
    return dry ? `Raining now, ending in ${minutesFrom(dry.Time)} min` : 'Raining for the next hour';
  }
  const first = future.find(wet);
  return first ? `Rain starting in ${Math.max(1, minutesFrom(first.Time))} min` : undefined;
}

/** What to say when the forecast cannot be shown, by the server's reason code (getErrorCode) and status. */
export function forecastErrorText(code: string | undefined, status: number | undefined): string {
  if (code === 'ForecastNotSubscribed' || code === 'WeatherNotConfigured') return 'Forecast not available';
  if (code === 'ForecastDeviceNotFound') return 'This vehicle is not on the map right now';
  if (status === 403 || status === 410) return 'The forecast is not available for this company';
  return 'Cannot load the forecast. Retrying.';
}

/** "Auto Refresh: 3 min · next 2:41" (Pro) or "Auto Refresh: 30 min" (free), as the prototype's tag. */
export function refreshLabel(view: 'free' | 'pro', secondsLeft?: number): string {
  if (view === 'free') return 'Auto Refresh: 30 min';
  const s = Math.max(0, Math.round(secondsLeft ?? 0));
  return `Auto Refresh: 3 min · next ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "2:41 PM" in the place's zone, for "updated 2:41 PM". */
export const updatedText = (unixMs: number, timeZone?: string): string => new Date(unixMs).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: timeZone || undefined });

/** The wind as a compact cell: "S 8", or "W 15-23" when the gust is higher than the speed (units are left off; the strip header says them once). */
export function windRangeText(ms: number | null | undefined, gustMs: number | null | undefined, directionDeg: number | null | undefined, system: UnitSystem): string {
  if (!num(ms)) return '—';
  const unit = weatherUnit('wind-speed', system);
  const speed = Math.round(unit.toDisplay(ms));
  const gust = num(gustMs) ? Math.round(unit.toDisplay(gustMs)) : speed;
  const value = gust > speed ? `${speed}-${gust}` : `${speed}`;
  return num(directionDeg) ? `${compassPoint(directionDeg)} ${value}` : value;
}

/** True for the hour that starts a new calendar day in the place's zone (the strip marks it with the weekday). */
export function startsDay(unixSec: number, timeZone?: string): boolean {
  const parts = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: timeZone || undefined }).formatToParts(new Date(unixSec * 1000));
  const get = (t: string) => Number(parts.find((x) => x.type === t)?.value);
  return get('hour') === 0 && get('minute') === 0;
}

/** "MON" in the place's zone. */
export const weekdayShort = (unixSec: number, timeZone?: string): string => inZone(unixSec, { weekday: 'short' }, timeZone).toUpperCase();

/** The forecast hour for a timeline hour (unix s at the start of the UTC hour); undefined when the provider's list does not hold it. */
export const forecastHourAt = (forecast: MapWeatherForecast | undefined, hourSec: number): MapWeatherForecastHour | undefined => forecast?.Hourly.find((h) => h.Time === hourSec);

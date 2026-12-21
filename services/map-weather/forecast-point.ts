/**
 * The point a picked place is asked for (places client plan, section 3). One Call has a platform-wide quota of about 1,000 calls a day, so a place is asked for once,
 * when it is picked, and two points inside the same 0.1 degree cell (about 11 km) are one request and one cache entry for 10 minutes.
 */
export const FORECAST_POINT_STEP = 0.1;

/** `-0` would make a second key for the same cell ("-0.0"), so it is turned into 0. */
const cell = (v: number): number => Number((Math.round(v / FORECAST_POINT_STEP) * FORECAST_POINT_STEP).toFixed(1)) + 0;

export function roundForecastPoint(p: { lat: number; lon: number }): { lat: number; lon: number } {
  return { lat: cell(p.lat), lon: cell(p.lon) };
}

/** The cache key of a place's forecast: "28.5,-81.4". */
export function forecastPointKey(p: { lat: number; lon: number }): string {
  const r = roundForecastPoint(p);
  return `${r.lat.toFixed(1)},${r.lon.toFixed(1)}`;
}

// Pure: the numbers of an OpenWeather 3.0 data frame (client spec companyMapWeather_client_spec.md, section 5).
// A frame is one picture of the whole world in Web Mercator. A grey picture holds one value per pixel; a wind picture holds the
// east-west component in red and the north-south one in green. The range the 0..255 pixel values stand for is written in the
// EXIF description of the file ("data_min=-57.0;data_max=41.5", "u_min=..;u_max=..;v_min=..;v_max=.."). Ported from MF5's owm3-frames.ts
// without the Leaflet parts and without the key.

export type FieldRange =
  | { kind: 'scalar'; min: number; max: number }
  | { kind: 'wind'; uMin: number; uMax: number; vMin: number; vMax: number };

/** The values of a decoded frame in the layer's base unit. `a` is the value, or the east-west wind in m/s; `b` is the north-south wind. */
export type WeatherField = {
  width: number;
  height: number;
  a: Float32Array;
  b?: Float32Array;
  /** Start of the hour the frame is for, unix seconds. */
  time: number;
};

/** How many leading bytes hold the EXIF text. */
export const EXIF_BYTES = 8000;

/** The text of the first bytes as latin1, where the value range is written. */
export function readExifText(bytes: Uint8Array): string {
  const n = Math.min(bytes.length, EXIF_BYTES);
  let s = '';
  for (let i = 0; i < n; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

function readNumber(meta: string, key: string): number {
  // The key must not be the tail of another (data_min inside metadata_min).
  const m = new RegExp('(?:^|[^A-Za-z_])' + key + '=(-?[0-9.]+(?:[eE]-?[0-9]+)?)').exec(meta);
  return m ? parseFloat(m[1]) : NaN;
}

/** The range written in the picture, or null when it is missing or incomplete. Wind is recognised by u_min. */
export function parseFieldRange(meta: string): FieldRange | null {
  const uMin = readNumber(meta, 'u_min');
  if (!Number.isNaN(uMin)) {
    const uMax = readNumber(meta, 'u_max');
    const vMin = readNumber(meta, 'v_min');
    const vMax = readNumber(meta, 'v_max');
    return [uMax, vMin, vMax].some(Number.isNaN) ? null : { kind: 'wind', uMin, uMax, vMin, vMax };
  }
  const min = readNumber(meta, 'data_min');
  const max = readNumber(meta, 'data_max');
  return Number.isNaN(min) || Number.isNaN(max) ? null : { kind: 'scalar', min, max };
}

/**
 * Value = (min + pixel / 255 * (max - min)) * scale + offset, as the server's X-Weather-Scale and X-Weather-Offset headers describe.
 * Wind keeps both components (scale and offset apply to both; the server sends 1 and 0 for the wind file).
 * `px` is RGBA, `width * height * 4` bytes.
 */
export function decodeField(px: ArrayLike<number>, width: number, height: number, range: FieldRange, scale: number, offset: number, time: number): WeatherField {
  const count = width * height;
  const a = new Float32Array(count);
  if (range.kind === 'wind') {
    const b = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      a[i] = (range.uMin + (px[i * 4] / 255) * (range.uMax - range.uMin)) * scale + offset;
      b[i] = (range.vMin + (px[i * 4 + 1] / 255) * (range.vMax - range.vMin)) * scale + offset;
    }
    return { width, height, a, b, time };
  }
  for (let i = 0; i < count; i++) {
    a[i] = (range.min + (px[i * 4] / 255) * (range.max - range.min)) * scale + offset;
  }
  return { width, height, a, time };
}

/** The latitude where Web Mercator ends (the picture's top and bottom edge). */
export const MERCATOR_MAX_LAT = 85.0511287798;

/** Where a place is in the picture: u from 0 (west, -180) to 1 (east), v from 0 (north) to 1 (south), both Web Mercator. Latitudes beyond the poles of the projection are clamped. */
export function lonLatToUv(lon: number, lat: number): { u: number; v: number } {
  const phi = (Math.max(-MERCATOR_MAX_LAT, Math.min(MERCATOR_MAX_LAT, lat)) * Math.PI) / 180;
  const y = Math.log(Math.tan(Math.PI / 4 + phi / 2));
  return { u: (lon + 180) / 360, v: (1 - y / Math.PI) / 2 };
}

/** The inverse of lonLatToUv, for tests and for the arrow grid. */
export function uvToLonLat(u: number, v: number): { lon: number; lat: number } {
  const y = (1 - 2 * v) * Math.PI;
  return { lon: u * 360 - 180, lat: ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI };
}

/**
 * Bilinear sample of one channel at (u, v): pixel centres are at half-integers, u wraps round the antimeridian, v is clamped at the poles.
 */
export function sampleBilinear(data: Float32Array, width: number, height: number, u: number, v: number): number {
  const fx = (u - Math.floor(u)) * width - 0.5;
  const fy = v * height - 0.5;
  let x0 = Math.floor(fx);
  let y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  let x1 = x0 + 1;
  let y1 = y0 + 1;
  x0 = ((x0 % width) + width) % width;
  x1 = ((x1 % width) + width) % width;
  y0 = Math.min(height - 1, Math.max(0, y0));
  y1 = Math.min(height - 1, Math.max(0, y1));
  const top = data[y0 * width + x0] * (1 - tx) + data[y0 * width + x1] * tx;
  const bottom = data[y1 * width + x0] * (1 - tx) + data[y1 * width + x1] * tx;
  return top * (1 - ty) + bottom * ty;
}

/** The value at a place; for wind `a` is east-west and `b` north-south, in m/s. */
export function sampleField(field: WeatherField, lon: number, lat: number): { a: number; b?: number } {
  const { u, v } = lonLatToUv(lon, lat);
  const a = sampleBilinear(field.a, field.width, field.height, u, v);
  return field.b ? { a, b: sampleBilinear(field.b, field.width, field.height, u, v) } : { a };
}

/** Wind speed from its components, m/s. */
export const windSpeed = (u: number, v: number): number => Math.hypot(u, v);

/** The bearing the wind blows TO, degrees clockwise from north, 0..360 (the arrows' direction). */
export function windToDegrees(u: number, v: number): number {
  return ((Math.atan2(u, v) * 180) / Math.PI + 360) % 360;
}

/** The bearing the wind comes FROM (the spoken convention: "northwest wind"). */
export function windFromDegrees(u: number, v: number): number {
  return (windToDegrees(u, v) + 180) % 360;
}

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/** The compass point a bearing in degrees is closest to. */
export const compassPoint = (degrees: number): string => COMPASS[Math.round((((degrees % 360) + 360) % 360) / 22.5) % 16];

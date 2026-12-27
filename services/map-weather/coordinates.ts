/**
 * Coordinates typed into the map search box (places client plan, section 2). Pure and local: a text that parses here never goes to the geocoder.
 * Order is always latitude, then longitude.
 *
 * Accepted:
 *   28.54, -81.38     28.54 -81.38     28.54;-81.38           decimal, separated by a comma, a semicolon or a space
 *   28.54N 81.38W     N28.54 W81.38    28.54° N, 81.38° W     with hemisphere letters (S and W make a number negative)
 *   28°32'24"N 81°22'48"W    28 32 24 N 81 22 48 W    28°32.4'N 81°22.8'W    degrees, minutes, seconds (or decimal minutes), letters required
 *
 * A pair separated by a space only, with no letters, needs a decimal point in one of the numbers: "10 20" is a house number and a street, not a place.
 */
export type CoordinateParse =
  | { ok: true; lat: number; lon: number }
  /** It reads as a pair of numbers (or as degrees) but is not on the globe: latitude beyond 90 or longitude beyond 180, typically swapped. */
  | { ok: false; reason: 'range' };

const NUM = String.raw`-?\d+(?:\.\d+)?`;
const DECIMAL = new RegExp(
  String.raw`^\s*(?:([NS])\s*)?(${NUM})\s*°?\s*(?:([NS])\s*)?(?:[,;]|\s)\s*(?:([EW])\s*)?(${NUM})\s*°?\s*([EW])?\s*$`,
  'i',
);
// One half in degrees, minutes (decimal allowed) and optionally seconds; the symbols may be spaces. The letter closes the half.
const HALF = String.raw`(\d{1,3})\s*(?:°|\s)\s*(\d{1,2}(?:\.\d+)?)\s*(?:['′’]|\s)\s*(?:(\d{1,2}(?:\.\d+)?)\s*(?:["″”]|\s)\s*)?`;
const DMS = new RegExp(String.raw`^\s*${HALF}([NS])\s*[,;]?\s*${HALF}([EW])\s*$`, 'i');

const inRange = (lat: number, lon: number): boolean => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

function signed(value: number, letter: string | undefined, negativeLetter: string): number | undefined {
  if (!letter) return value;
  // "-28.54 S" says the sign twice: not a coordinate we trust.
  if (value < 0) return undefined;
  return letter.toUpperCase() === negativeLetter ? -value : value;
}

/** `null` when the text is not coordinates at all (it is a place name or junk and may go to the geocoder). */
export function parseCoordinates(text: string): CoordinateParse | null {
  const t = text.trim();
  if (!t) return null;

  const dms = DMS.exec(t);
  if (dms) {
    const half = (d: string, m: string, s: string | undefined) => Number(d) + Number(m) / 60 + Number(s ?? 0) / 3600;
    const [, d1, m1, s1, ns, d2, m2, s2, ew] = dms;
    if (Number(m1) >= 60 || Number(m2) >= 60 || Number(s1 ?? 0) >= 60 || Number(s2 ?? 0) >= 60) return { ok: false, reason: 'range' };
    const lat = signed(half(d1, m1, s1), ns, 'S');
    const lon = signed(half(d2, m2, s2), ew, 'W');
    if (lat === undefined || lon === undefined) return null;
    return inRange(lat, lon) ? { ok: true, lat, lon } : { ok: false, reason: 'range' };
  }

  const dec = DECIMAL.exec(t);
  if (!dec) return null;
  const [, pre1, a, post1, pre2, b, post2] = dec;
  // A letter before and after the same number, or the two halves in the wrong order (E/W first), is not a pair we understand.
  if ((pre1 && post1) || (pre2 && post2)) return null;
  const latLetter = pre1 ?? post1;
  const lonLetter = pre2 ?? post2;
  const separatedBySpaceOnly = !/[,;]/.test(t) && !latLetter && !lonLetter;
  if (separatedBySpaceOnly && !a.includes('.') && !b.includes('.')) return null;
  const lat = signed(Number(a), latLetter, 'S');
  const lon = signed(Number(b), lonLetter, 'W');
  if (lat === undefined || lon === undefined) return null;
  return inRange(lat, lon) ? { ok: true, lat, lon } : { ok: false, reason: 'range' };
}

/** "28.5400, -81.3800": the label of a coordinates row and of the pin that has no better name. */
export const coordinatesText = (lat: number, lon: number): string => `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

import type { WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';

type Shape = GeoJSON.Polygon | GeoJSON.MultiPolygon;
type Ring = GeoJSON.Position[];

/** The feeder's "nearby" rule: outside the area but within this distance of it. */
export const NEARBY_KM = 40;

const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LON_EQUATOR = 111_320;

/** Metres east/north of `origin`, a flat approximation that is good to a few metres over 100 km. */
function project(lon: number, lat: number, origin: { lat: number; lon: number }): [number, number] {
  return [(lon - origin.lon) * Math.cos((origin.lat * Math.PI) / 180) * M_PER_DEG_LON_EQUATOR, (lat - origin.lat) * M_PER_DEG_LAT];
}

/** Even-odd test of the origin (0, 0 in projected metres) against one ring. */
function insideRing(ring: Ring, origin: { lat: number; lon: number }): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = project(ring[i][0], ring[i][1], origin);
    const [xj, yj] = project(ring[j][0], ring[j][1], origin);
    if (yi > 0 !== yj > 0 && 0 < ((xj - xi) * (0 - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Distance from the origin to the closest edge of the ring, in metres. */
function edgeDistanceM(ring: Ring, origin: { lat: number; lon: number }): number {
  let best = Infinity;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = project(ring[j][0], ring[j][1], origin);
    const [bx, by] = project(ring[i][0], ring[i][1], origin);
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, (-ax * dx - ay * dy) / len2));
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}

const polygons = (shape: Shape): GeoJSON.Position[][][] => (shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates);

/** How a point relates to an alert outline: inside it, within `nearbyKm` of it, or neither. Holes count as outside. */
export function pointVersusShape(point: { lat: number; lon: number }, shape: Shape, nearbyKm: number = NEARBY_KM): 'inside' | 'nearby' | undefined {
  let nearest = Infinity;
  for (const rings of polygons(shape)) {
    if (rings.length === 0) continue;
    const inOuter = insideRing(rings[0], point);
    const inHole = rings.slice(1).some((h) => insideRing(h, point));
    if (inOuter && !inHole) return 'inside';
    for (const ring of rings) nearest = Math.min(nearest, edgeDistanceM(ring, point));
  }
  return nearest <= nearbyKm * 1000 ? 'nearby' : undefined;
}

type Bbox = { west: number; south: number; east: number; north: number };

const bboxOf = (a: WeatherAlertMapDto): Bbox | undefined =>
  a.BboxMinLon != null && a.BboxMinLat != null && a.BboxMaxLon != null && a.BboxMaxLat != null ? { west: a.BboxMinLon, south: a.BboxMinLat, east: a.BboxMaxLon, north: a.BboxMaxLat } : undefined;

/** The box grown by `km` on every side, as degrees at this latitude. */
function grown(b: Bbox, km: number): Bbox {
  const dLat = (km * 1000) / M_PER_DEG_LAT;
  const midLat = (b.south + b.north) / 2;
  const dLon = (km * 1000) / (M_PER_DEG_LON_EQUATOR * Math.max(0.05, Math.cos((midLat * Math.PI) / 180)));
  return { west: b.west - dLon, south: b.south - dLat, east: b.east + dLon, north: b.north + dLat };
}

const inBox = (p: { lat: number; lon: number }, b: Bbox): boolean => p.lat >= b.south && p.lat <= b.north && p.lon >= b.west && p.lon <= b.east;

export type AlertAtPoint = {
  alert: WeatherAlertMapDto;
  /** `box`: the alert has no outline (or it has not arrived), so only its bounding box says it may reach the point. */
  relation: 'inside' | 'nearby' | 'box';
};

export type AlertsAtPoint = {
  rows: AlertAtPoint[];
  /** Alerts that cannot be placed at all: no outline and no bounding box. */
  unplaced: number;
};

/**
 * The alerts that touch a point, worked out in the portal from what it already loads: the context's alert rows (every active alert, no spatial limit) and their outlines
 * from /api/weather-alerts/areas. The point is inside an outline, or within `NEARBY_KM` of it (the feeder's "nearby" rule). An alert with no outline falls back to its
 * bounding box grown by the same distance, marked `box`: it may or may not reach the point.
 * The outlines are the simplified ones used for drawing (11 m), good enough for a 40 km rule.
 */
export function alertsAtPoint(alerts: readonly WeatherAlertMapDto[], shapes: ReadonlyMap<number, Shape>, point: { lat: number; lon: number }, nearbyKm: number = NEARBY_KM): AlertsAtPoint {
  const rows: AlertAtPoint[] = [];
  let unplaced = 0;
  for (const alert of alerts) {
    const box = bboxOf(alert);
    const shape = shapes.get(alert.Id);
    if (box && !inBox(point, grown(box, nearbyKm))) continue;
    if (shape) {
      const relation = pointVersusShape(point, shape, nearbyKm);
      if (relation) rows.push({ alert, relation });
    } else if (box) {
      rows.push({ alert, relation: 'box' });
    } else {
      unplaced += 1;
    }
  }
  return { rows, unplaced };
}

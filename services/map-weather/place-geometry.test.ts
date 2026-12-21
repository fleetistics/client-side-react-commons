import type { WeatherAlertMapDto } from '@/client-side.Commons/dataLayer/model/company-map/company-map-context';
import { forecastPointKey, roundForecastPoint } from './forecast-point';
import { alertsAtPoint, pointVersusShape } from './place-geometry';

const alert = (Id: number, extra: Partial<WeatherAlertMapDto> = {}): WeatherAlertMapDto => ({ Id, ProviderId: 1, EventKindId: 9, LevelId: 2, SeverityId: 3, IsMarine: false, AreaVersion: 1, HasArea: true, ...extra });
/** A square around (lat, lon), `half` degrees on each side. */
const square = (lat: number, lon: number, half: number): GeoJSON.Polygon => ({ type: 'Polygon', coordinates: [[[lon - half, lat - half], [lon + half, lat - half], [lon + half, lat + half], [lon - half, lat + half], [lon - half, lat - half]]] });
const box = (lat: number, lon: number, half: number) => ({ BboxMinLon: lon - half, BboxMinLat: lat - half, BboxMaxLon: lon + half, BboxMaxLat: lat + half });

describe('pointVersusShape', () => {
  const s = square(40, -100, 1);

  it('is inside for a point in the square and nearby within 40 km of its edge', () => {
    expect(pointVersusShape({ lat: 40, lon: -100 }, s)).toBe('inside');
    // 1.2 degrees east of the centre is 0.2 degree (about 17 km at 40 N) past the edge
    expect(pointVersusShape({ lat: 40, lon: -98.8 }, s)).toBe('nearby');
    // 2 degrees past the edge is about 170 km
    expect(pointVersusShape({ lat: 40, lon: -97 }, s)).toBeUndefined();
  });

  it('measures the distance in metres, not degrees', () => {
    // 0.3 degree north of the edge is 33 km: nearby; 0.4 is 44 km: not
    expect(pointVersusShape({ lat: 41.3, lon: -100 }, s)).toBe('nearby');
    expect(pointVersusShape({ lat: 41.4, lon: -100 }, s)).toBeUndefined();
  });

  it('treats a hole as outside and its rim as nearby', () => {
    const withHole: GeoJSON.Polygon = { type: 'Polygon', coordinates: [...square(40, -100, 1).coordinates, ...square(40, -100, 0.2).coordinates] };
    expect(pointVersusShape({ lat: 40, lon: -100 }, withHole)).toBe('nearby');
    expect(pointVersusShape({ lat: 40, lon: -99.2 }, withHole)).toBe('inside');
  });

  it('reads every polygon of a multipolygon', () => {
    const multi: GeoJSON.MultiPolygon = { type: 'MultiPolygon', coordinates: [square(10, 10, 1).coordinates, square(40, -100, 1).coordinates] };
    expect(pointVersusShape({ lat: 40, lon: -100 }, multi)).toBe('inside');
    expect(pointVersusShape({ lat: 10, lon: 10 }, multi)).toBe('inside');
    expect(pointVersusShape({ lat: 25, lon: -45 }, multi)).toBeUndefined();
  });

  it('uses another distance when asked', () => {
    // 1 degree past the edge is about 85 km
    expect(pointVersusShape({ lat: 40, lon: -98 }, s)).toBeUndefined();
    expect(pointVersusShape({ lat: 40, lon: -98 }, s, 100)).toBe('nearby');
  });
});

describe('alertsAtPoint', () => {
  const far = { lat: 61.2, lon: -149.9 }; // Anchorage, far from any vehicle of a lower-48 company

  it('finds an alert over a point far from anything else', () => {
    const alerts = [alert(1, box(61.2, -149.9, 1)), alert(2, box(40, -100, 1))];
    const shapes = new Map([[1, square(61.2, -149.9, 1)], [2, square(40, -100, 1)]]);
    const r = alertsAtPoint(alerts, shapes, far);
    expect(r.rows.map((x) => [x.alert.Id, x.relation])).toEqual([[1, 'inside']]);
    expect(r.unplaced).toBe(0);
  });

  it('marks an alert without an outline by its box, and counts one with neither as unplaced', () => {
    const alerts = [alert(1, { HasArea: false, ...box(61.2, -149.9, 1) }), alert(2, { HasArea: false }), alert(3, { HasArea: false, ...box(40, -100, 1) })];
    const r = alertsAtPoint(alerts, new Map(), far);
    expect(r.rows.map((x) => [x.alert.Id, x.relation])).toEqual([[1, 'box']]);
    expect(r.unplaced).toBe(1);
  });

  it('skips an alert whose box is beyond 40 km without reading its outline, and finds a nearby one', () => {
    const alerts = [alert(1, box(40, -100, 1)), alert(2, box(40, -100, 1))];
    const shapes = new Map([[1, square(40, -100, 1)], [2, square(40, -100, 1)]]);
    expect(alertsAtPoint(alerts, shapes, { lat: 40, lon: -96 }).rows).toEqual([]);
    expect(alertsAtPoint(alerts, shapes, { lat: 40, lon: -98.8 }).rows.map((x) => x.relation)).toEqual(['nearby', 'nearby']);
  });
});

describe('forecast point', () => {
  it('rounds to 0.1 degrees', () => {
    expect(roundForecastPoint({ lat: 28.5399, lon: -81.3801 })).toEqual({ lat: 28.5, lon: -81.4 });
    expect(forecastPointKey({ lat: 28.54, lon: -81.38 })).toBe('28.5,-81.4');
  });

  it('gives one key to every point of a cell, and not to the next cell', () => {
    expect(forecastPointKey({ lat: 28.51, lon: -81.41 })).toBe(forecastPointKey({ lat: 28.54, lon: -81.36 }));
    expect(forecastPointKey({ lat: 28.56, lon: -81.38 })).not.toBe(forecastPointKey({ lat: 28.54, lon: -81.38 }));
  });

  it('never writes -0', () => {
    expect(forecastPointKey({ lat: -0.01, lon: 0.02 })).toBe('0.0,0.0');
  });
});

import { coordinatesText, parseCoordinates } from './coordinates';

const ok = (text: string) => {
  const r = parseCoordinates(text);
  if (!r || !r.ok) throw new Error(`expected coordinates for "${text}", got ${JSON.stringify(r)}`);
  return r;
};

describe('parseCoordinates', () => {
  it('reads a decimal pair with a comma, a semicolon or a space', () => {
    for (const text of ['28.54, -81.38', '28.54,-81.38', '28.54 , -81.38', '28.54; -81.38', '28.54 -81.38', '  28.54   -81.38  ']) {
      expect(ok(text)).toEqual({ ok: true, lat: 28.54, lon: -81.38 });
    }
  });

  it('reads hemisphere letters before or after the numbers, in any case', () => {
    expect(ok('28.54N 81.38W')).toEqual({ ok: true, lat: 28.54, lon: -81.38 });
    expect(ok('28.54 N, 81.38 W')).toEqual({ ok: true, lat: 28.54, lon: -81.38 });
    expect(ok('N28.54 W81.38')).toEqual({ ok: true, lat: 28.54, lon: -81.38 });
    expect(ok('28.54° n 81.38° w')).toEqual({ ok: true, lat: 28.54, lon: -81.38 });
    expect(ok('33.87S 151.21E')).toEqual({ ok: true, lat: -33.87, lon: 151.21 });
    expect(ok('33.87 S, 151.21 E')).toEqual({ ok: true, lat: -33.87, lon: 151.21 });
    // a missing letter means the positive hemisphere
    expect(ok('28.54N 81.38')).toEqual({ ok: true, lat: 28.54, lon: 81.38 });
  });

  it('reads degrees, minutes and seconds', () => {
    const a = ok('28°32\'24"N 81°22\'48"W');
    expect(a.lat).toBeCloseTo(28.54, 6);
    expect(a.lon).toBeCloseTo(-81.38, 6);
    const b = ok('28 32 24 N 81 22 48 W');
    expect(b.lat).toBeCloseTo(28.54, 6);
    expect(b.lon).toBeCloseTo(-81.38, 6);
    const c = ok("28°32.4'N, 81°22.8'W");
    expect(c.lat).toBeCloseTo(28.54, 6);
    expect(c.lon).toBeCloseTo(-81.38, 6);
    const d = ok('33°52\'12"S 151°12\'36"E');
    expect(d.lat).toBeCloseTo(-33.87, 6);
    expect(d.lon).toBeCloseTo(151.21, 6);
  });

  it('accepts the edges of the globe and zero', () => {
    expect(ok('90, 180')).toEqual({ ok: true, lat: 90, lon: 180 });
    expect(ok('-90, -180')).toEqual({ ok: true, lat: -90, lon: -180 });
    expect(ok('0, 0')).toEqual({ ok: true, lat: 0, lon: 0 });
    expect(ok('0.0 0.0')).toEqual({ ok: true, lat: 0, lon: 0 });
  });

  it('says "range" for a pair that is off the globe, such as longitude first', () => {
    expect(parseCoordinates('-122.4, 37.8')).toEqual({ ok: false, reason: 'range' });
    expect(parseCoordinates('91, 10')).toEqual({ ok: false, reason: 'range' });
    expect(parseCoordinates('10, 181')).toEqual({ ok: false, reason: 'range' });
    expect(parseCoordinates('95.5N 10E')).toEqual({ ok: false, reason: 'range' });
    expect(parseCoordinates('28°75\'00"N 81°22\'48"W')).toEqual({ ok: false, reason: 'range' });
  });

  it('is null for anything that is not a coordinate pair', () => {
    for (const text of ['', '   ', 'Orlando', 'Orlando, FL', '10 20', '123 Main St', '28.54', '28.54,', '28.54, -81.38, 5', 'N 28.54 S 81.38', 'abc 1.5', '1.5 abc', '-28.54S 81.38W', '28.54E 81.38W', '12:30', '2026-12-21']) {
      expect(parseCoordinates(text), text).toBeNull();
    }
  });

  it('needs a decimal point for a bare pair separated by a space', () => {
    expect(parseCoordinates('40 -74')).toBeNull();
    expect(ok('40, -74')).toEqual({ ok: true, lat: 40, lon: -74 });
    expect(ok('40.1 -74')).toEqual({ ok: true, lat: 40.1, lon: -74 });
  });
});

describe('coordinatesText', () => {
  it('writes four decimals', () => {
    expect(coordinatesText(28.54, -81.38)).toBe('28.5400, -81.3800');
  });
});

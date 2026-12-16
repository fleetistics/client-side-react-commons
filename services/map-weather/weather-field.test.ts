const latin1 = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));

import {
  compassPoint,
  decodeField,
  lonLatToUv,
  parseFieldRange,
  readExifText,
  sampleBilinear,
  sampleField,
  uvToLonLat,
  windFromDegrees,
  windSpeed,
  windToDegrees,
} from './weather-field';

const rgba = (...pixels: Array<[number, number, number]>) => {
  const out = new Uint8ClampedArray(pixels.length * 4);
  pixels.forEach(([r, g, b], i) => out.set([r, g, b, 255], i * 4));
  return out;
};

describe('readExifText and parseFieldRange', () => {
  it('reads a scalar range from the first bytes as latin1', () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xe1, ...latin1('xx data_min=-57.0;data_max=41.5 yy')]);
    expect(parseFieldRange(readExifText(bytes))).toEqual({ kind: 'scalar', min: -57, max: 41.5 });
  });

  it('reads a wind range, and exponent notation', () => {
    const text = 'u_min=-30.5;u_max=28;v_min=-2.5e1;v_max=1.5E1';
    expect(parseFieldRange(text)).toEqual({ kind: 'wind', uMin: -30.5, uMax: 28, vMin: -25, vMax: 15 });
  });

  it('gives null for a missing or incomplete range', () => {
    expect(parseFieldRange('nothing here')).toBeNull();
    expect(parseFieldRange('data_min=1')).toBeNull();
    expect(parseFieldRange('u_min=1;u_max=2;v_min=3')).toBeNull();
  });

  it('does not take a key that is the tail of another name', () => {
    expect(parseFieldRange('xdata_min=1;xdata_max=2')).toBeNull();
  });

  it('ignores bytes after the first 8000', () => {
    const bytes = new Uint8Array(9000).fill(32);
    bytes.set(latin1('data_min=0;data_max=1'), 8500);
    expect(parseFieldRange(readExifText(bytes))).toBeNull();
  });
});

describe('decodeField', () => {
  it('applies range, scale and offset: (min + pixel / 255 * (max - min)) * scale + offset', () => {
    const f = decodeField(rgba([0, 0, 0], [255, 0, 0], [51, 0, 0]), 3, 1, { kind: 'scalar', min: -10, max: 40 }, 2, 1, 7200);
    expect(f.time).toBe(7200);
    expect(f.b).toBeUndefined();
    expect(f.a[0]).toBeCloseTo(-19, 5); // -10 * 2 + 1
    expect(f.a[1]).toBeCloseTo(81, 5); // 40 * 2 + 1
    expect(f.a[2]).toBeCloseTo((-10 + 10) * 2 + 1, 4); // pixel 51 = a fifth of the range = 0
  });

  it('keeps both wind components: red is east-west, green north-south', () => {
    const f = decodeField(rgba([255, 0, 9], [0, 255, 9]), 2, 1, { kind: 'wind', uMin: -20, uMax: 20, vMin: -10, vMax: 10 }, 1, 0, 0);
    expect([f.a[0], f.b![0]]).toEqual([20, -10]);
    expect([f.a[1], f.b![1]]).toEqual([-20, 10]);
  });

  it('precipitation intensity: the file is in mm/s and the server gives scale 3600', () => {
    const f = decodeField(rgba([255, 0, 0]), 1, 1, { kind: 'scalar', min: 0, max: 0.01 }, 3600, 0, 0);
    expect(f.a[0]).toBeCloseTo(36, 3);
  });
});

describe('lonLatToUv', () => {
  it('puts the corners and the middle of the world where the picture has them', () => {
    expect(lonLatToUv(-180, 85.0511287798)).toEqual({ u: 0, v: expect.closeTo(0, 6) });
    expect(lonLatToUv(180, -85.0511287798).u).toBe(1);
    expect(lonLatToUv(180, -85.0511287798).v).toBeCloseTo(1, 6);
    const mid = lonLatToUv(0, 0);
    expect(mid.u).toBe(0.5);
    expect(mid.v).toBeCloseTo(0.5, 9);
  });

  it('clamps the latitude beyond the Mercator poles', () => {
    expect(lonLatToUv(10, 90).v).toBeCloseTo(0, 6);
    expect(lonLatToUv(10, -90).v).toBeCloseTo(1, 6);
  });

  it('round-trips through uvToLonLat', () => {
    const { u, v } = lonLatToUv(-97.5, 39.8);
    const back = uvToLonLat(u, v);
    expect(back.lon).toBeCloseTo(-97.5, 9);
    expect(back.lat).toBeCloseTo(39.8, 9);
  });
});

describe('sampleBilinear', () => {
  // 4 x 2: row 0 = 0 10 20 30, row 1 = 100 110 120 130
  const data = Float32Array.from([0, 10, 20, 30, 100, 110, 120, 130]);

  it('returns the pixel value at a pixel centre', () => {
    expect(sampleBilinear(data, 4, 2, 0.5 / 4, 0.5 / 2)).toBeCloseTo(0, 6);
    expect(sampleBilinear(data, 4, 2, 2.5 / 4, 1.5 / 2)).toBeCloseTo(120, 6);
  });

  it('blends the four neighbours', () => {
    // half way between pixel (1,0) and (2,1): centre of the four 10, 20, 110, 120
    expect(sampleBilinear(data, 4, 2, 2 / 4, 1 / 2)).toBeCloseTo(65, 6);
  });

  it('wraps round the antimeridian (u beyond 1 and below 0, and between the last and the first column)', () => {
    // between the last column (30) and the first (0): at u = 1 exactly
    expect(sampleBilinear(data, 4, 2, 1, 0.25)).toBeCloseTo(15, 6);
    expect(sampleBilinear(data, 4, 2, 1.125, 0.25)).toBeCloseTo(sampleBilinear(data, 4, 2, 0.125, 0.25), 6);
    expect(sampleBilinear(data, 4, 2, -0.875, 0.25)).toBeCloseTo(sampleBilinear(data, 4, 2, 0.125, 0.25), 6);
  });

  it('clamps at the poles instead of wrapping', () => {
    expect(sampleBilinear(data, 4, 2, 0.125, 0)).toBeCloseTo(sampleBilinear(data, 4, 2, 0.125, 0.25), 6); // above the top row centre = the top row
    expect(sampleBilinear(data, 4, 2, 0.125, 1)).toBeCloseTo(100 + 0, 6); // below the bottom row centre = the bottom row
  });
});

describe('sampleField and wind', () => {
  it('samples a scalar field at a place', () => {
    const a = new Float32Array(4).fill(5);
    expect(sampleField({ width: 2, height: 2, a, time: 0 }, -100, 40)).toEqual({ a: 5 });
  });

  it('samples both wind components', () => {
    const a = new Float32Array(4).fill(3);
    const b = new Float32Array(4).fill(-4);
    expect(sampleField({ width: 2, height: 2, a, b, time: 0 }, 10, 10)).toEqual({ a: 3, b: -4 });
  });

  it('wind speed is the length of (u, v)', () => {
    expect(windSpeed(3, -4)).toBe(5);
  });

  it('the arrow points where the wind blows to; the readout says where it comes from', () => {
    // u east, v north. A wind blowing to the north-east (u > 0, v > 0) comes from the south-west.
    expect(windToDegrees(0, 10)).toBeCloseTo(0, 9); // blowing north
    expect(windToDegrees(10, 0)).toBeCloseTo(90, 9); // blowing east
    expect(windToDegrees(0, -10)).toBeCloseTo(180, 9);
    expect(windToDegrees(-10, 0)).toBeCloseTo(270, 9);
    expect(windFromDegrees(0, 10)).toBeCloseTo(180, 9); // a north-blowing wind is a south wind
    expect(windFromDegrees(10, 10)).toBeCloseTo(225, 9); // blowing to NE comes from SW
    expect(compassPoint(windFromDegrees(10, -10))).toBe('NW'); // blowing to SE comes from NW
  });

  it('compass points round to the nearest of 16 and wrap at 360', () => {
    expect(compassPoint(0)).toBe('N');
    expect(compassPoint(359)).toBe('N');
    expect(compassPoint(11.2)).toBe('N');
    expect(compassPoint(11.3)).toBe('NNE');
    expect(compassPoint(-90)).toBe('W');
  });
});

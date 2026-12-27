import { buildColorTable, legendTicks, LUT_SIZE, lutIndex, niceStep, parseCssColor } from './weather-colors';
import type { MapWeatherColorStop } from '@/client-side.Commons/dataLayer/model/map-weather/map-weather';

const px = (table: ReturnType<typeof buildColorTable>, i: number) => Array.from(table.lut.slice(i * 4, i * 4 + 4));

describe('parseCssColor', () => {
  it('reads #rrggbb, #rgb, rgb() and rgba()', () => {
    expect(parseCssColor('#ff8000')).toEqual([255, 128, 0, 1]);
    expect(parseCssColor('#f80')).toEqual([255, 136, 0, 1]);
    expect(parseCssColor('rgb(1, 2, 3)')).toEqual([1, 2, 3, 1]);
    expect(parseCssColor('rgba(10,20,30,0.5)')).toEqual([10, 20, 30, 0.5]);
  });

  it('rejects what it does not know', () => {
    expect(() => parseCssColor('red')).toThrow();
    expect(() => parseCssColor('rgb(1,2)')).toThrow();
  });
});

describe('buildColorTable', () => {
  const stops: MapWeatherColorStop[] = [[0, 'rgba(0,0,0,0)'], [10, 'rgb(100,200,50)'], [20, '#0000ff']];
  const table = buildColorTable(stops);

  it('has the range of the first and last stop and 1024 steps', () => {
    expect([table.lo, table.hi]).toEqual([0, 20]);
    expect(table.lut.length).toBe(LUT_SIZE * 4);
  });

  it('is the stop colour at a stop and linear between (alpha too)', () => {
    expect(px(table, 0)).toEqual([0, 0, 0, 0]);
    expect(px(table, LUT_SIZE - 1)).toEqual([0, 0, 255, 255]);
    const mid = px(table, lutIndex(table, 5)); // half way between stop 0 and stop 1
    expect(mid[0]).toBeCloseTo(50, -0.5);
    expect(mid[1]).toBeCloseTo(100, -0.5);
    expect(mid[3]).toBeCloseTo(128, -0.5);
    const atStop = px(table, lutIndex(table, 10));
    expect(atStop[0]).toBeCloseTo(100, 0);
    expect(atStop[3]).toBe(255);
  });

  it('below the first stop and above the last the end colours hold (lutIndex clamps)', () => {
    expect(lutIndex(table, -50)).toBe(0);
    expect(lutIndex(table, 500)).toBe(LUT_SIZE - 1);
    expect(px(table, lutIndex(table, 500))).toEqual([0, 0, 255, 255]);
  });

  it('NaN (no data) has no index', () => {
    expect(lutIndex(table, NaN)).toBe(-1);
  });

  it('copes with a duplicated stop value (a step)', () => {
    const step = buildColorTable([[0, '#000000'], [5, '#000000'], [5, '#ffffff'], [10, '#ffffff']]);
    expect(px(step, 0)).toEqual([0, 0, 0, 255]);
    expect(px(step, LUT_SIZE - 1)).toEqual([255, 255, 255, 255]);
  });

  it('needs two stops', () => {
    expect(() => buildColorTable([[0, '#000']])).toThrow();
  });
});

describe('legendTicks', () => {
  const temp: MapWeatherColorStop[] = [[-40, '#000'], [45, '#fff']];

  it('gives 4 to 6 ticks in the user\'s unit, at round numbers, in order', () => {
    for (const system of ['Metric', 'Standard'] as const) {
      const ticks = legendTicks(temp, 'temperature', system);
      expect(ticks.length).toBeGreaterThanOrEqual(4);
      expect(ticks.length).toBeLessThanOrEqual(6);
      for (let i = 1; i < ticks.length; i++) expect(ticks[i].fraction).toBeGreaterThan(ticks[i - 1].fraction);
      ticks.forEach((t) => {
        expect(t.fraction).toBeGreaterThanOrEqual(0);
        expect(t.fraction).toBeLessThanOrEqual(1);
      });
    }
  });

  it('Standard ticks are °F values placed at the right base value', () => {
    const ticks = legendTicks(temp, 'temperature', 'Standard');
    ticks.forEach((t) => {
      const f = parseFloat(t.text);
      const celsius = ((f - 32) * 5) / 9;
      expect(t.text.endsWith('°F')).toBe(true);
      expect(t.fraction).toBeCloseTo((celsius + 40) / 85, 6);
      expect(f % 10 === 0 || f % 5 === 0 || f % 20 === 0).toBe(true);
    });
  });

  it('a zero tick is written as 0, never -0', () => {
    const ticks = legendTicks([[-20, '#000'], [20, '#fff']], 'temperature', 'Metric');
    expect(ticks.some((t) => t.text === '0 °C')).toBe(true);
    expect(ticks.some((t) => t.text.startsWith('-0 '))).toBe(false);
  });

  it('works for a tiny range (precipitation rate in inches)', () => {
    const ticks = legendTicks([[0, '#000'], [40, '#fff']], 'precipitation-rate', 'Standard');
    expect(ticks.length).toBeGreaterThanOrEqual(4);
    expect(ticks[0].text.endsWith('in/h')).toBe(true);
  });

  it('writes the digits the step needs: 20 in, not 20.0 in; 0.5 in/h keeps one', () => {
    const snow = legendTicks([[0, '#000'], [2, '#fff']], 'snow-depth', 'Standard'); // 0..78.7 in
    expect(snow.map((t) => t.text)).toEqual(['0 in', '20 in', '40 in', '60 in']);
    const rate = legendTicks([[0, '#000'], [40, '#fff']], 'precipitation-rate', 'Standard'); // 0..1.57 in/h
    expect(rate.map((t) => t.text)).toEqual(['0.0 in/h', '0.5 in/h', '1.0 in/h', '1.5 in/h']);
  });

  it('gives no ticks for an empty range', () => {
    expect(legendTicks([[5, '#000'], [5, '#fff']], 'temperature', 'Metric')).toEqual([]);
  });
});

describe('niceStep', () => {
  it('rounds up to 1, 2, 2.5, 5 times a power of ten', () => {
    expect(niceStep(85, 5)).toBe(20);
    expect(niceStep(10, 5)).toBe(2);
    expect(niceStep(1, 5)).toBe(0.2);
    expect(niceStep(60, 5)).toBe(20);
  });

  it('a percentage bar is read in quarters', () => {
    const ticks = legendTicks([[0, '#000'], [100, '#fff']], 'cloud-cover', 'Standard');
    expect(ticks.map((t) => t.text)).toEqual(['0 %', '25 %', '50 %', '75 %', '100 %']);
  });
});

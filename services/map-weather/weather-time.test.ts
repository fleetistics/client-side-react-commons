import { hourOf, isNewerRadarFrame, retryDelayMs } from './weather-time';

describe('weather time', () => {
  it('hourOf is the start of the current UTC hour in seconds', () => {
    expect(hourOf(Date.UTC(2026, 11, 16, 14, 59, 59, 999))).toBe(Date.UTC(2026, 11, 16, 14) / 1000);
    expect(hourOf(Date.UTC(2026, 11, 16, 14))).toBe(Date.UTC(2026, 11, 16, 14) / 1000);
  });

  it('retries after 30 s, 60 s, 120 s ... up to 5 min', () => {
    expect([0, 1, 2, 3, 4, 10].map(retryDelayMs)).toEqual([30_000, 60_000, 120_000, 240_000, 300_000, 300_000]);
  });

  it('a radar frame replaces the shown one only when newer', () => {
    expect(isNewerRadarFrame(600, undefined)).toBe(true);
    expect(isNewerRadarFrame(1200, 600)).toBe(true);
    expect(isNewerRadarFrame(600, 600)).toBe(false);
    expect(isNewerRadarFrame(600, 1200)).toBe(false);
  });
});

import { cachedFieldCount, clearFieldCache, fieldCacheId, getCachedField, MAX_FRAMES, putCachedField } from './field-cache';
import type { WeatherField } from './weather-field';

const field = (time: number): WeatherField => ({ width: 1, height: 1, a: new Float32Array(1), time });

beforeEach(() => clearFieldCache());

describe('fieldCacheId', () => {
  it('Wind Speed and Wind Direction share the wind picture; scalar layers are their own', () => {
    const speed = { Key: 'owm3.wind_speed', Field: { Variable: 'wind-speed' as const } };
    const dir = { Key: 'owm3.wind_direction', Field: { Variable: 'wind-direction' as const } };
    expect(fieldCacheId(speed, 3600)).toBe(fieldCacheId(dir, 3600));
    expect(fieldCacheId(speed, 3600)).not.toBe(fieldCacheId(speed, 7200));
    expect(fieldCacheId({ Key: 'owm3.temperature', Field: { Variable: 'scalar' } }, 3600)).toBe('owm3.temperature@3600');
  });
});

describe('the field cache', () => {
  it('keeps at most MAX_FRAMES frames and drops the least recently used', () => {
    for (let i = 0; i < MAX_FRAMES; i++) putCachedField(`f${i}`, field(i));
    getCachedField('f0'); // f0 is now the most recent, so f1 is the oldest
    putCachedField('extra', field(99));
    expect(cachedFieldCount()).toBe(MAX_FRAMES);
    expect(getCachedField('f1')).toBeUndefined();
    expect(getCachedField('f0')?.time).toBe(0);
    expect(getCachedField('extra')?.time).toBe(99);
  });

  it('putting the same id again replaces it without growing', () => {
    putCachedField('a', field(1));
    putCachedField('a', field(2));
    expect(cachedFieldCount()).toBe(1);
    expect(getCachedField('a')?.time).toBe(2);
  });
});

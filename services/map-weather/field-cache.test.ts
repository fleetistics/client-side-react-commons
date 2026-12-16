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
  it('keeps at most 3 frames and drops the least recently used', () => {
    putCachedField('a', field(1));
    putCachedField('b', field(2));
    putCachedField('c', field(3));
    getCachedField('a'); // a is now the most recent
    putCachedField('d', field(4));
    expect(cachedFieldCount()).toBe(MAX_FRAMES);
    expect(getCachedField('b')).toBeUndefined();
    expect(getCachedField('a')?.time).toBe(1);
    expect(getCachedField('d')?.time).toBe(4);
  });

  it('putting the same id again replaces it without growing', () => {
    putCachedField('a', field(1));
    putCachedField('a', field(2));
    expect(cachedFieldCount()).toBe(1);
    expect(getCachedField('a')?.time).toBe(2);
  });
});

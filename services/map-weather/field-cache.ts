// The decoded weather frames, outside Redux (client spec sections 4 and 5): a frame is 8 to 16 MB of numbers, so the store
// holds only the key. At most MAX_FRAMES are kept (v2: several layers at once, and the next two hours of each while playing); the least recently used goes first.
import type { WeatherField } from './weather-field';

export const MAX_FRAMES = 8;

const frames = new Map<string, WeatherField>();

/**
 * The cache id of a frame. Wind Speed and Wind Direction share the wind picture, so they share one id; every scalar layer is its own picture.
 */
export function fieldCacheId(layer: { Key: string; Field?: { Variable: 'scalar' | 'wind-speed' | 'wind-direction' } }, hour: number): string {
  const picture = layer.Field && layer.Field.Variable !== 'scalar' ? 'wind' : layer.Key;
  return `${picture}@${hour}`;
}

export function getCachedField(id: string): WeatherField | undefined {
  const field = frames.get(id);
  if (field) {
    // Mark as most recently used.
    frames.delete(id);
    frames.set(id, field);
  }
  return field;
}

export function putCachedField(id: string, field: WeatherField): void {
  frames.delete(id);
  frames.set(id, field);
  while (frames.size > MAX_FRAMES) frames.delete(frames.keys().next().value!);
}

export function clearFieldCache(): void {
  frames.clear();
}

export function cachedFieldCount(): number {
  return frames.size;
}

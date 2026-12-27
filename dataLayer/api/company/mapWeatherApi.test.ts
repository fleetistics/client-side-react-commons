import { installApiMock, jsonResponse } from '@test-utils';
import { makeStore } from '@/client-side.Commons/dataLayer/core/store';
import { getErrorCode, getErrorStatus } from '@/client-side.Commons/dataLayer/core/apiError';
import { clearFieldCache, getCachedField } from '@/client-side.Commons/services/map-weather/field-cache';
import { fetchRadarFrames, fetchRadarLatest, fetchWeatherField, isWeatherApiUrl, mapWeatherApi, resolveWeatherUrl, setPictureDecoder } from './mapWeatherApi';

const latin1 = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const HOUR = 1_800_000_000 - (1_800_000_000 % 3600);

/** A "picture": the EXIF text and a pad, standing for a 1440 x 1440 JPEG of 160 KB. The fake decoder returns 2 million pixels. */
function pictureBody(): ArrayBuffer {
  const bytes = new Uint8Array(160_000);
  bytes.set(latin1('ExifDescription data_min=-40;data_max=45'), 20);
  return bytes.buffer;
}

const WIDTH = 1440;
const decode = async () => ({ px: new Uint8ClampedArray(WIDTH * WIDTH * 4).fill(128), width: WIDTH, height: WIDTH });

beforeEach(() => {
  clearFieldCache();
  setPictureDecoder(decode);
});
afterEach(() => {
  setPictureDecoder(undefined);
  jest.restoreAllMocks();
});

describe('downloadWeatherField (transport check, client spec 12.1)', () => {
  it('leaves nothing in the store after 1.5 s and raises no serializable-check warning', async () => {
    const errors = jest.spyOn(console, 'error');
    const { requests } = installApiMock({
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: () =>
        new Response(pictureBody(), { status: 200, headers: { 'Content-Type': 'image/jpeg', 'X-Weather-Scale': '1', 'X-Weather-Offset': '0' } }),
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR + 3600}`]: () =>
        new Response(pictureBody(), { status: 200, headers: { 'Content-Type': 'image/jpeg', 'X-Weather-Scale': '1', 'X-Weather-Offset': '0' } }),
    });
    const store = makeStore({ autoBatch: false });

    await fetchWeatherField(store.dispatch, { key: 'owm3.temperature', hour: HOUR, cacheId: `t@${HOUR}` });
    await fetchWeatherField(store.dispatch, { key: 'owm3.temperature', hour: HOUR + 3600, cacheId: `t@${HOUR + 3600}` });
    expect(requests).toHaveLength(2);

    // The decoded numbers are in the module's own cache, with the range applied: pixel 128 of -40..45.
    const field = getCachedField(`t@${HOUR}`)!;
    expect(field.a).toHaveLength(WIDTH * WIDTH);
    expect(field.a[0]).toBeCloseTo(-40 + (128 / 255) * 85, 4);

    await sleep(1500);
    expect(Object.keys(store.getState().api.queries)).toHaveLength(0);
    // Whatever is in the store (nothing) is small: no buffer, no Float32Array.
    expect(JSON.stringify(store.getState()).length).toBeLessThan(5000);
    expect(errors.mock.calls.filter((c) => String(c[0]).includes('non-serializable'))).toHaveLength(0);
  }, 10_000);

  it('applies the server\'s X-Weather-Scale and X-Weather-Offset', async () => {
    installApiMock({
      [`GET /api/map-weather/fields/owm3.precipitation_intensity/${HOUR}`]: () =>
        new Response(pictureBody(), { status: 200, headers: { 'X-Weather-Scale': '3600', 'X-Weather-Offset': '1' } }),
    });
    const store = makeStore({ autoBatch: false });
    await fetchWeatherField(store.dispatch, { key: 'owm3.precipitation_intensity', hour: HOUR, cacheId: 'p' });
    expect(getCachedField('p')!.a[5]).toBeCloseTo((-40 + (128 / 255) * 85) * 3600 + 1, 1);
  });

  it('does not download a frame that is already in the cache', async () => {
    const { requests } = installApiMock({
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: () => new Response(pictureBody(), { status: 200 }),
    });
    const store = makeStore({ autoBatch: false });
    const request = { key: 'owm3.temperature', hour: HOUR, cacheId: 'same' };
    await fetchWeatherField(store.dispatch, request);
    await fetchWeatherField(store.dispatch, request);
    expect(requests).toHaveLength(1);
  });

  it('two callers asking for the same frame at once share one download and both find it in the cache', async () => {
    const { requests } = installApiMock({
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: async () => {
        await sleep(30);
        return new Response(pictureBody(), { status: 200 });
      },
    });
    const store = makeStore({ autoBatch: false });
    const request = { key: 'owm3.temperature', hour: HOUR, cacheId: 'twice' };
    await Promise.all([fetchWeatherField(store.dispatch, request), fetchWeatherField(store.dispatch, request)]);
    expect(requests).toHaveLength(1);
    expect(getCachedField('twice')).toBeDefined();
  });

  it('throws the RTK error for a 404 (the frame is not published yet), without retrying it', async () => {
    const { requests } = installApiMock({
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: () => jsonResponse({ status: 404, code: 'NotFound' }, 404),
    });
    const store = makeStore({ autoBatch: false });
    let thrown: unknown;
    await fetchWeatherField(store.dispatch, { key: 'owm3.temperature', hour: HOUR, cacheId: 'x' }).catch((e) => (thrown = e));
    expect(getErrorStatus(thrown)).toBe(404);
    // The error body stays the server's readable ProblemDetails (not an ArrayBuffer), so apiError.ts can read it.
    expect(getErrorCode(thrown)).toBe('NotFound');
    expect(requests).toHaveLength(1);
    expect(getCachedField('x')).toBeUndefined();
  });

  it('503 (key not configured) is a 5xx: the shared layer retries it twice, then throws', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const { requests } = installApiMock({
      [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: () => jsonResponse({ status: 503 }, 503),
    });
    const store = makeStore({ autoBatch: false });
    let thrown: unknown;
    await fetchWeatherField(store.dispatch, { key: 'owm3.temperature', hour: HOUR, cacheId: 'y' }).catch((e) => (thrown = e));
    expect(getErrorStatus(thrown)).toBe(503);
    expect(requests).toHaveLength(3);
  });

  it('a picture without a value range is a parsing error and caches nothing', async () => {
    installApiMock({ [`GET /api/map-weather/fields/owm3.temperature/${HOUR}`]: () => new Response(new Uint8Array(100).buffer, { status: 200 }) });
    const store = makeStore({ autoBatch: false });
    await expect(fetchWeatherField(store.dispatch, { key: 'owm3.temperature', hour: HOUR, cacheId: 'z' })).rejects.toBeDefined();
    expect(getCachedField('z')).toBeUndefined();
  });
});

describe('the other endpoints', () => {
  it('the layer list is an ordinary query', async () => {
    installApiMock({ 'GET /api/map-weather/layers': () => jsonResponse({ Enabled: true, Layers: [{ Key: 'owm3.temperature', Name: 'Temperature' }] }) });
    const store = makeStore({ autoBatch: false });
    const sub = store.dispatch(mapWeatherApi.endpoints.getMapWeatherLayers.initiate());
    const result = await sub;
    expect(result.data?.Layers[0].Key).toBe('owm3.temperature');
    sub.unsubscribe();
  });

  it('two radar checks at once share one call and both get the time', async () => {
    const { requests } = installApiMock({
      'GET /api/map-weather/radar/latest': async () => {
        await sleep(30);
        return jsonResponse({ Time: 1_799_999_400 });
      },
    });
    const store = makeStore({ autoBatch: false });
    const both = await Promise.all([fetchRadarLatest(store.dispatch, '/api/map-weather/radar/latest'), fetchRadarLatest(store.dispatch, '/api/map-weather/radar/latest')]);
    expect(both).toEqual([1_799_999_400, 1_799_999_400]);
    expect(requests).toHaveLength(1);
  });

  it('radar latest gives the frame time', async () => {
    installApiMock({ 'GET /api/map-weather/radar/latest': () => jsonResponse({ Time: 1_799_999_400 }) });
    const store = makeStore({ autoBatch: false });
    await expect(fetchRadarLatest(store.dispatch, '/api/map-weather/radar/latest')).resolves.toBe(1_799_999_400);
  });
});

describe('URLs', () => {
  it('resolveWeatherUrl keeps absolute URLs and gives a server-relative one the server origin', () => {
    expect(resolveWeatherUrl('https://x.example/api/map-weather/radar/latest')).toBe('https://x.example/api/map-weather/radar/latest');
    expect(resolveWeatherUrl('/api/map-weather/road')).toMatch(/\/api\/map-weather\/road$/);
    expect(resolveWeatherUrl('/api/map-weather/road')).not.toContain('/api/api/');
  });

  it('only the API\'s map-weather routes get the token; the basemap hosts never do', () => {
    expect(isWeatherApiUrl(resolveWeatherUrl('/api/map-weather/radar/1/2/3/4.png'))).toBe(true);
    expect(isWeatherApiUrl('https://mt0.google.com/vt/lyrs=y&x=1&y=2&z=3')).toBe(false);
    expect(isWeatherApiUrl('https://tile.openstreetmap.org/3/1/2.png')).toBe(false);
    expect(isWeatherApiUrl(resolveWeatherUrl('/api/company/map-context'))).toBe(false);
    // A look-alike on another host.
    expect(isWeatherApiUrl('https://evil.example/api/map-weather/x')).toBe(false);
  });
});

describe('fetchRadarFrames (v2)', () => {
  it('reads the observed frame and the forecast window', async () => {
    installApiMock({ 'GET /api/map-weather/radar/frames': () => jsonResponse({ LatestObserved: 1_800_000_600, ForecastFrom: 1_800_001_200, ForecastUntil: 1_800_020_000, StepSeconds: 600 }) });
    const frames = await fetchRadarFrames(makeStore({ autoBatch: false }).dispatch, '/api/map-weather/radar/latest');
    expect(frames).toEqual({ LatestObserved: 1_800_000_600, ForecastFrom: 1_800_001_200, ForecastUntil: 1_800_020_000, StepSeconds: 600 });
  });

  it('an older server (404 on frames) falls back to latest, with no forecast', async () => {
    const { requests } = installApiMock({
      'GET /api/map-weather/radar/frames': () => jsonResponse({ status: 404 }, 404),
      'GET /api/map-weather/radar/latest': () => jsonResponse({ Time: 1_800_000_000 }),
    });
    const frames = await fetchRadarFrames(makeStore({ autoBatch: false }).dispatch, '/api/map-weather/radar/latest');
    expect(frames).toEqual({ LatestObserved: 1_800_000_000, StepSeconds: 600 });
    expect(requests).toHaveLength(2);
  });

  it('no radar at all (404 on both) throws the 404 for the caller', async () => {
    installApiMock({
      'GET /api/map-weather/radar/frames': () => jsonResponse({ status: 404 }, 404),
      'GET /api/map-weather/radar/latest': () => jsonResponse({ status: 404 }, 404),
    });
    let thrown: unknown;
    await fetchRadarFrames(makeStore({ autoBatch: false }).dispatch, '/api/map-weather/radar/latest').catch((e) => (thrown = e));
    expect(getErrorStatus(thrown)).toBe(404);
  });

  it('a 503 on frames is thrown, not hidden by the fallback', async () => {
    installApiMock({ 'GET /api/map-weather/radar/frames': () => jsonResponse({ status: 503 }, 503) });
    let thrown: unknown;
    await fetchRadarFrames(makeStore({ autoBatch: false }).dispatch, '/api/map-weather/radar/latest').catch((e) => (thrown = e));
    expect(getErrorStatus(thrown)).toBe(503);
  });
});

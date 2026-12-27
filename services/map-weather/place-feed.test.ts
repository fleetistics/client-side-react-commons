import { placeAllClear, placeFeed, placeFeedBanner, type PlaceFeedInput } from './place-feed';

const ok: PlaceFeedInput = { context: 'ready', hasAlerts: true, outlines: 'ready', stale: false };

describe('placeFeed', () => {
  it('is ok when everything arrived and the feeder is current', () => {
    expect(placeFeed(ok)).toBe('ok');
    // an empty but loaded feed is a real all-clear
    expect(placeFeed({ ...ok, hasAlerts: false })).toBe('ok');
  });

  it('is loading while the map data or the outlines are on their way', () => {
    expect(placeFeed({ ...ok, context: 'loading', hasAlerts: false })).toBe('loading');
    expect(placeFeed({ ...ok, context: 'idle', hasAlerts: false })).toBe('loading');
    expect(placeFeed({ ...ok, outlines: 'loading' })).toBe('loading');
  });

  it('is unavailable when the map data cannot be had or the outlines failed', () => {
    expect(placeFeed({ ...ok, context: 'unavailable', hasAlerts: false })).toBe('unavailable');
    expect(placeFeed({ ...ok, context: 'error', hasAlerts: false })).toBe('unavailable');
    expect(placeFeed({ ...ok, outlines: 'failed' })).toBe('unavailable');
  });

  it('keeps the last alerts through a failed refresh of the map data', () => {
    expect(placeFeed({ ...ok, context: 'error', hasAlerts: true })).toBe('ok');
  });

  it('is stale when the feeder is behind, and loading or unavailable come first', () => {
    expect(placeFeed({ ...ok, stale: true })).toBe('stale');
    expect(placeFeed({ ...ok, stale: true, outlines: 'failed' })).toBe('unavailable');
    expect(placeFeed({ ...ok, stale: true, context: 'loading', hasAlerts: false })).toBe('loading');
  });
});

describe('placeFeedBanner and placeAllClear', () => {
  it('says why when the data is doubtful and nothing when it is fine', () => {
    expect(placeFeedBanner('loading')).toBe('Loading the alerts…');
    expect(placeFeedBanner('unavailable')).toMatch(/not available/);
    expect(placeFeedBanner('stale')).toMatch(/out of date/);
    expect(placeFeedBanner('ok')).toBeUndefined();
  });

  it('gives the all-clear only for an ok feed with no rows', () => {
    expect(placeAllClear('ok', 0, 40)).toBe('No active alerts here or within 40 km.');
    expect(placeAllClear('ok', 2, 40)).toBeUndefined();
    for (const feed of ['loading', 'unavailable', 'stale'] as const) expect(placeAllClear(feed, 0, 40)).toBeUndefined();
  });
});

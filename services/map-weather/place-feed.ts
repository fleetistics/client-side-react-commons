/**
 * Whether the alerts at a picked place can be trusted (places client plan, section 3). "No active alerts here" is only true when the alerts were loaded, their outlines came,
 * and the feeder is up to date; otherwise the block must not say it. In order: the map's own data is not there (not reached, or not yet), the outlines are not there, the feeder
 * is stale; else the list is as good as the portal's data.
 */
export type PlaceFeedInput = {
  /** The company map context's status (`CompanyMapStatus`): the alert rows arrive with it. */
  context: string;
  /** The context has delivered alert rows at least once (an `error` after that still has the last ones). */
  hasAlerts: boolean;
  /** The outlines of `/api/weather-alerts/areas`. */
  outlines: 'loading' | 'ready' | 'failed';
  /** The feeder's `/status` says it is out of date; false also when the status itself could not be read. */
  stale: boolean;
};

export type PlaceFeed = 'loading' | 'unavailable' | 'stale' | 'ok';

export function placeFeed(i: PlaceFeedInput): PlaceFeed {
  if (i.context === 'unavailable') return 'unavailable';
  if (i.context === 'error' && !i.hasAlerts) return 'unavailable';
  if (i.context === 'idle' || i.context === 'loading') return 'loading';
  if (i.outlines === 'loading') return 'loading';
  if (i.outlines === 'failed') return 'unavailable';
  return i.stale ? 'stale' : 'ok';
}

/** The line above the list when the data cannot be trusted; none when it can. */
export function placeFeedBanner(feed: PlaceFeed): string | undefined {
  if (feed === 'loading') return 'Loading the alerts…';
  if (feed === 'unavailable') return 'Alerts are not available right now, so this list may be incomplete.';
  if (feed === 'stale') return 'The alert feed is out of date, so this list may be missing alerts.';
  return undefined;
}

/** The "nothing here" line: only when the data can be trusted. With a doubtful feed the banner says why there is nothing to show as an all-clear. */
export function placeAllClear(feed: PlaceFeed, rows: number, km: number): string | undefined {
  return feed === 'ok' && rows === 0 ? `No active alerts here or within ${km} km.` : undefined;
}

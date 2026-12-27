import type { MapWeatherRadarFrames } from '../../dataLayer/model/map-weather/map-weather';

/** The timeline has one chip per hour from now: offsets 0..23 (client plan v2, P3). */
export const TIMELINE_HOURS = 24;
const HOUR = 3600;

/** The start of the UTC hour (unix seconds) that holds `nowSec`. */
export function hourStartOf(nowSec: number): number {
  return Math.floor(nowSec / HOUR) * HOUR;
}

/** The hour a field layer shows for a timeline offset: the current UTC hour, plus the offset. */
export function fieldHour(nowSec: number, offset: number): number {
  return hourStartOf(nowSec) + offset * HOUR;
}

/** Play: one hour on, wrapping back to now after the last chip. */
export function nextOffset(offset: number): number {
  return (offset + 1) % TIMELINE_HOURS;
}

/** The offsets to load ahead while playing (the next two hours, wrapping). */
export function prefetchOffsets(offset: number): number[] {
  return [nextOffset(offset), nextOffset(nextOffset(offset))].filter((o) => o !== offset);
}

/** What the radar shows at a timeline offset. */
export type RadarChoice =
  | { kind: 'observed'; time: number }
  | { kind: 'forecast'; time: number }
  /** The radar forecast does not reach this hour: nothing is drawn; `until` is where it ends (unix s), when known. */
  | { kind: 'beyond'; until: number | undefined };

/**
 * The radar frame for a timeline offset. Offset 0 is the latest observed frame. Later hours use the forecast frame at the hour (frames are 10 minutes
 * apart, the timeline is hourly): up to ForecastUntil; past it, or when there is no forecast at all, the radar draws nothing.
 */
export function radarFor(frames: MapWeatherRadarFrames, nowSec: number, offset: number): RadarChoice {
  if (offset <= 0) return { kind: 'observed', time: frames.LatestObserved };
  const step = frames.StepSeconds || 600;
  const wanted = Math.floor(fieldHour(nowSec, offset) / step) * step;
  const until = frames.ForecastUntil ?? undefined;
  if (until === undefined || wanted > until) return { kind: 'beyond', until };
  return { kind: 'forecast', time: wanted };
}

const TIME_OPTIONS: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };

/** "Fri, Dec 18, 9:00 PM" (US English like the prototype); `timeZone` is for tests. */
export function formatForecastTime(unixSec: number, timeZone?: string): string {
  return new Date(unixSec * 1000).toLocaleString('en-US', { ...TIME_OPTIONS, timeZone });
}

/** The hour chip on the map: "Now (current conditions)" or "Forecast Fri, Dec 18, 9:00 PM". */
export function hourChipText(nowSec: number, offset: number, timeZone?: string): string {
  return offset === 0 ? 'Now (current conditions)' : `Forecast ${formatForecastTime(fieldHour(nowSec, offset), timeZone)}`;
}

/** The short label of a timeline chip: "Now", "9 PM". */
export function timelineChipText(nowSec: number, offset: number, timeZone?: string): string {
  return offset === 0 ? 'Now' : new Date(fieldHour(nowSec, offset) * 1000).toLocaleTimeString('en-US', { hour: 'numeric', timeZone });
}

/** The legend line for a radar choice. */
export function radarLegendNote(choice: RadarChoice, timeZone?: string): string | undefined {
  if (choice.kind === 'forecast') return 'Radar forecast (model)';
  if (choice.kind === 'beyond') {
    return choice.until === undefined
      ? 'No radar forecast available. Try Precipitation intensity.'
      : `The radar forecast ends at ${new Date(choice.until * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone })}. Try Precipitation intensity.`;
  }
  return undefined;
}

import { fieldHour, formatForecastTime, hourChipText, hourStartOf, nextOffset, prefetchOffsets, radarFor, radarLegendNote, timelineChipText, TIMELINE_HOURS } from './weather-timeline';

// 2026-12-18 14:25:00 UTC
const NOW = Date.UTC(2026, 11, 18, 14, 25) / 1000;
const HOUR_START = Date.UTC(2026, 11, 18, 14) / 1000;

describe('hours', () => {
  it('starts the field hour at the UTC hour', () => {
    expect(hourStartOf(NOW)).toBe(HOUR_START);
    expect(fieldHour(NOW, 0)).toBe(HOUR_START);
    expect(fieldHour(NOW, 3)).toBe(HOUR_START + 3 * 3600);
  });
  it('Play wraps after the last chip', () => {
    expect(nextOffset(0)).toBe(1);
    expect(nextOffset(TIMELINE_HOURS - 1)).toBe(0);
  });
  it('prefetches the next two hours, wrapping', () => {
    expect(prefetchOffsets(4)).toEqual([5, 6]);
    expect(prefetchOffsets(TIMELINE_HOURS - 1)).toEqual([0, 1]);
  });
});

describe('radarFor', () => {
  const frames = { LatestObserved: HOUR_START + 1200, ForecastFrom: HOUR_START + 1800, ForecastUntil: HOUR_START + 6 * 3600, StepSeconds: 600 };
  it('offset 0 is the latest observed frame', () => {
    expect(radarFor(frames, NOW, 0)).toEqual({ kind: 'observed', time: frames.LatestObserved });
  });
  it('a later hour uses the forecast frame at the hour', () => {
    expect(radarFor(frames, NOW, 2)).toEqual({ kind: 'forecast', time: HOUR_START + 2 * 3600 });
  });
  it('the last hour inside the forecast still draws; the edge is inclusive', () => {
    expect(radarFor(frames, NOW, 6)).toEqual({ kind: 'forecast', time: HOUR_START + 6 * 3600 });
  });
  it('past the forecast edge draws nothing and says where it ended', () => {
    expect(radarFor(frames, NOW, 7)).toEqual({ kind: 'beyond', until: frames.ForecastUntil });
  });
  it('no forecast at all (an older server) draws nothing for later hours', () => {
    expect(radarFor({ LatestObserved: frames.LatestObserved, StepSeconds: 600 }, NOW, 1)).toEqual({ kind: 'beyond', until: undefined });
  });
  it('snaps to the frame step', () => {
    expect(radarFor({ ...frames, StepSeconds: 1800 }, NOW + 1000, 1)).toEqual({ kind: 'forecast', time: HOUR_START + 3600 });
  });
});

describe('texts', () => {
  it('chip text', () => {
    expect(hourChipText(NOW, 0, 'UTC')).toBe('Now (current conditions)');
    expect(hourChipText(NOW, 7, 'UTC')).toBe('Forecast Fri, Dec 18, 9:00 PM');
    expect(timelineChipText(NOW, 0, 'UTC')).toBe('Now');
    expect(timelineChipText(NOW, 7, 'UTC')).toBe('9 PM');
    expect(formatForecastTime(HOUR_START, 'UTC')).toBe('Fri, Dec 18, 2:00 PM');
  });
  it('legend notes', () => {
    expect(radarLegendNote({ kind: 'observed', time: 1 })).toBeUndefined();
    expect(radarLegendNote({ kind: 'forecast', time: 1 })).toBe('Radar forecast (model)');
    expect(radarLegendNote({ kind: 'beyond', until: HOUR_START }, 'UTC')).toContain('ends at 2:00 PM');
    expect(radarLegendNote({ kind: 'beyond', until: undefined })).toContain('No radar forecast');
  });
});

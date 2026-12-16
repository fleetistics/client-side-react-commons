// Pure: the moments weather layers are asked for. Version 1 always shows "now" (client spec section 6.4), but every request names its time,
// so a later time slider only changes where "now" comes from.

/** The start of the hour a moment falls in, unix seconds (the server accepts a multiple of 3600). */
export function hourOf(nowMs: number): number {
  return Math.floor(nowMs / 1000 / 3600) * 3600;
}

/** "Weather at 2:00 PM" / "Radar at 2:30 PM": the data time in the browser's time zone. */
export function formatDataTime(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** Retry delays for a failed frame: 30 s, 60 s, 120 s ... up to 5 min (client spec section 11). */
export function retryDelayMs(attempt: number): number {
  return Math.min(300_000, 30_000 * Math.pow(2, Math.max(0, attempt)));
}

/** A radar frame is newer than the one on screen. */
export const isNewerRadarFrame = (latest: number, shown: number | undefined): boolean => shown === undefined || latest > shown;

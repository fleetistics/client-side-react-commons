/**
 * The time zones a user (Profile > Preferences) or a company (Admin > Configuration) can choose. The stored value is the IANA id.
 * MUST equal SupportedTimeZones.cs in api-server (Controllers/migration/CompanySettings/Services), which validates the company value:
 * change both together (a server test pins that list).
 */
export const TIME_ZONES = [
  { id: "America/New_York", label: "Eastern (ET)" },
  { id: "America/Chicago", label: "Central (CT)" },
  { id: "America/Denver", label: "Mountain (MT)" },
  { id: "America/Phoenix", label: "Arizona (MST)" },
  { id: "America/Los_Angeles", label: "Pacific (PT)" },
  { id: "America/Anchorage", label: "Alaska (AKT)" },
  { id: "Pacific/Honolulu", label: "Hawaii (HT)" },
  { id: "UTC", label: "UTC" },
] as const

export type TimeZoneId = (typeof TIME_ZONES)[number]["id"]

export const DEFAULT_TIME_ZONE: TimeZoneId = "America/New_York"

export function isTimeZoneId(value: unknown): value is TimeZoneId {
  return typeof value === "string" && TIME_ZONES.some(z => z.id === value)
}

/** The label of an id; an id that is not in the list shows as the default zone's label. */
export function timeZoneLabel(id: string): string {
  return (TIME_ZONES.find(z => z.id === id) ?? TIME_ZONES[0]).label
}

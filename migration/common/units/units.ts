/** The user's unit system: "Standard" (miles, gallons, MPG, °F ...) or "Metric". The preference itself is read in the app (use-unit-system.ts). */
export type UnitSystem = "Standard" | "Metric"

const METRES_PER_MILE = 1609.344
const LITRES_PER_US_GALLON = 3.785411784
/** MPG (US) × L/100 km: the two economy figures are reciprocal. */
const MPG_TIMES_LITRES_PER_100KM = (100 * LITRES_PER_US_GALLON) / (METRES_PER_MILE / 1000)

function group(value: number, decimals: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

export type Distance = { value: number; unit: "mi" | "km" }

/** Metres as miles (Standard) or kilometres (Metric). */
export function metresToDistance(metres: number, system: UnitSystem): Distance {
  return system === "Metric" ? { value: metres / 1000, unit: "km" } : { value: metres / METRES_PER_MILE, unit: "mi" }
}

/** "82,415 mi": the distance rounded to whole units with a thousands separator. */
export function formatDistance(metres: number, system: UnitSystem): string {
  const { value, unit } = metresToDistance(metres, system)
  return `${Math.round(value).toLocaleString("en-US")} ${unit}`
}

export type Volume = { value: number; unit: "gal" | "L" }

/** Litres as US gallons (Standard) or litres (Metric). */
export function litresToVolume(litres: number, system: UnitSystem): Volume {
  return system === "Metric" ? { value: litres, unit: "L" } : { value: litres / LITRES_PER_US_GALLON, unit: "gal" }
}

/** "1,234 gal" / "4,672 L" with the given number of decimals. */
export function formatVolume(litres: number, system: UnitSystem, decimals = 0): string {
  const { value, unit } = litresToVolume(litres, system)
  return `${group(value, decimals)} ${unit}`
}

export type Economy = { value: number; unit: "MPG" | "L/100 km" }

/** Fuel economy as MPG (US, Standard) or L/100 km (Metric). Null when the figure is not a positive finite number (0 L/100 km would be infinite MPG). */
export function litresPer100KmToEconomy(litresPer100Km: number, system: UnitSystem): Economy | null {
  if (!Number.isFinite(litresPer100Km) || litresPer100Km <= 0) return null
  return system === "Metric"
    ? { value: litresPer100Km, unit: "L/100 km" }
    : { value: MPG_TIMES_LITRES_PER_100KM / litresPer100Km, unit: "MPG" }
}

/** "7.4 MPG" / "31.8 L/100 km", one decimal; empty when there is no economy. */
export function formatEconomy(litresPer100Km: number, system: UnitSystem): string {
  const economy = litresPer100KmToEconomy(litresPer100Km, system)
  return economy ? `${group(economy.value, 1)} ${economy.unit}` : ""
}

/** Higher MPG is better, lower L/100 km is better: what the economy ranking and sort use. */
export function economyHigherIsBetter(system: UnitSystem): boolean {
  return system !== "Metric"
}

export function secondsToHours(seconds: number): number {
  return seconds / 3600
}

/** "1,234 h" with the given number of decimals. */
export function formatHours(seconds: number, decimals = 0): string {
  return `${group(secondsToHours(seconds), decimals)} h`
}

// ---- Form input: stored (SI-like) units <-> the units the user types in ----
// Stored: metres, seconds, litres, kg, mm, kPa, cubic litres (cargo, in litres), inches for wheel size. A field is shown and typed in the user's system and
// converted back with `round3` so a round trip through the form does not leave float dust (the server stores what it is sent).

const KG_PER_POUND = 0.45359237
const MM_PER_INCH = 25.4
const KPA_PER_PSI = 6.894757293168361
const LITRES_PER_CUBIC_FOOT = 28.316846592

/** Rounds to 3 decimals (what the form sends for a converted figure). */
export function round3(value: number): number {
  return Math.round(value * 1000) / 1000
}

/** The kinds of measure a form field holds; each has a stored unit and a Standard / Metric display unit. */
export type MeasureKind = "distance" | "volume" | "weight" | "length" | "pressure" | "cargo" | "hours"

const MEASURE: Record<MeasureKind, { perStandard: number; perMetric: number; standard: string; metric: string }> = {
  distance: { perStandard: METRES_PER_MILE, perMetric: 1000, standard: "mi", metric: "km" },
  volume: { perStandard: LITRES_PER_US_GALLON, perMetric: 1, standard: "gal", metric: "L" },
  weight: { perStandard: KG_PER_POUND, perMetric: 1, standard: "lb", metric: "kg" },
  length: { perStandard: MM_PER_INCH, perMetric: 1, standard: "in", metric: "mm" },
  pressure: { perStandard: KPA_PER_PSI, perMetric: 1, standard: "psi", metric: "kPa" },
  cargo: { perStandard: LITRES_PER_CUBIC_FOOT, perMetric: 1000, standard: "cu ft", metric: "m³" },
  hours: { perStandard: 3600, perMetric: 3600, standard: "hr", metric: "hr" },
}

/** The unit label of a measure in the user's system ("mi", "gal", "lb" ...). */
export function measureUnit(kind: MeasureKind, system: UnitSystem): string {
  return system === "Metric" ? MEASURE[kind].metric : MEASURE[kind].standard
}

/** A stored value (metres, litres, kg, mm, kPa, litres, seconds) as the number shown in the user's units (3 decimals, or 2 for a non-whole conversion factor). */
export function storedToInput(kind: MeasureKind, stored: number, system: UnitSystem): number {
  const m = MEASURE[kind]
  const per = system === "Metric" ? m.perMetric : m.perStandard
  const value = stored / per
  // A factor that is a whole number (km, L, kg, hr) shows 3 decimals; the others (miles, gallons, pounds ...) show 2, so a value typed as 9,000 lb does not come back as 8,999.999.
  return Number.isInteger(per) ? round3(value) : Math.round(value * 100) / 100
}

/** What the user typed (in their units) as the stored value, rounded to 3 decimals. */
export function inputToStored(kind: MeasureKind, typed: number, system: UnitSystem): number {
  const m = MEASURE[kind]
  return round3(typed * (system === "Metric" ? m.perMetric : m.perStandard))
}

export const distanceToMetres = (typed: number, system: UnitSystem) => inputToStored("distance", typed, system)
export const volumeToLitres = (typed: number, system: UnitSystem) => inputToStored("volume", typed, system)
export const hoursToSeconds = (typed: number) => inputToStored("hours", typed, "Standard")
export const weightToKg = (typed: number, system: UnitSystem) => inputToStored("weight", typed, system)
export const lengthToMm = (typed: number, system: UnitSystem) => inputToStored("length", typed, system)
export const pressureToKpa = (typed: number, system: UnitSystem) => inputToStored("pressure", typed, system)
export const cargoToLitres = (typed: number, system: UnitSystem) => inputToStored("cargo", typed, system)

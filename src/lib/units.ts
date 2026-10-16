export type UnitPreferences = {
  weightUnit: "kg" | "lb";
  heightUnit: "cm" | "ft";
  distanceUnit: "km" | "mi";
  timeFormat: "12" | "24";
  timeZone: string;
};
export const DEFAULT_UNITS: UnitPreferences = {
  weightUnit: "kg",
  heightUnit: "cm",
  distanceUnit: "km",
  timeFormat: "24",
  timeZone: "Asia/Hong_Kong",
};
export const weightFromKg = (
  kg: number,
  unit: UnitPreferences["weightUnit"],
) => (unit === "lb" ? kg * 2.20462262185 : kg);
export const weightToKg = (
  value: number,
  unit: UnitPreferences["weightUnit"],
) => (unit === "lb" ? value / 2.20462262185 : value);
export const heightFromCm = (
  cm: number,
  unit: UnitPreferences["heightUnit"],
) => (unit === "ft" ? cm / 30.48 : cm);
export const heightToCm = (
  value: number,
  unit: UnitPreferences["heightUnit"],
) => (unit === "ft" ? value * 30.48 : value);
export const distanceFromKm = (
  km: number,
  unit: UnitPreferences["distanceUnit"],
) => (unit === "mi" ? km / 1.609344 : km);
export function dateInZone(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const value = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${value("year")}-${value("month")}-${value("day")}`;
}
export function formatTime(
  value: Date,
  preferences: UnitPreferences,
  locale: string,
) {
  return value.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: preferences.timeFormat === "12",
    timeZone: preferences.timeZone,
  });
}
export function validTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value }).format();
    return true;
  } catch {
    return false;
  }
}

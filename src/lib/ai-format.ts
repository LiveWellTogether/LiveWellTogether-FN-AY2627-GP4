/** Pure helpers for the AI screens (no imports, so they are easy to test). */
import type { AiReport } from "./ai";

export type AiErrorCode =
  | "age"
  | "consent"
  | "quota"
  | "fewDays"
  | "noData"
  | "busy"
  | "unavailable"
  | "network";

const CODES: AiErrorCode[] = ["age", "consent", "quota", "fewDays", "noData", "busy", "unavailable"];

/** Turns an API failure into one of the messages the AI screens know. */
export function aiErrorCode(error: unknown): AiErrorCode {
  const status = (error as { status?: unknown } | null)?.status;
  if (typeof status !== "number") return "network";
  const code = (error as { body?: { code?: unknown } }).body?.code;
  if (typeof code === "string" && (CODES as string[]).includes(code)) return code as AiErrorCode;
  if (status === 429) return "quota";
  return status >= 500 ? "unavailable" : "network";
}

/** A fresh key for one "Analyse" press; a retry of the same press reuses it (DV-40). */
export function newIdempotencyKey(now = Date.now(), random = Math.random): string {
  const part = () => Math.floor(random() * 0x100000000).toString(16).padStart(8, "0");
  return `${now.toString(36)}-${part()}${part()}`;
}

/** Report language: Traditional Chinese when the app is in Chinese, otherwise English. */
export function aiLanguage(appLanguage: string): "en" | "zh-Hant" {
  return appLanguage.startsWith("zh") ? "zh-Hant" : "en";
}

/** "12 Oct – 18 Oct" in the app language; the dates are calendar days, so UTC keeps them as they are. */
export function reportPeriod(report: Pick<AiReport, "periodStart" | "periodEnd">, locale: string) {
  const format = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  return `${format(report.periodStart)} – ${format(report.periodEnd)}`;
}

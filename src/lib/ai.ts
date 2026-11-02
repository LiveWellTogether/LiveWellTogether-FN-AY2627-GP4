import { api } from "./api";

/** What the API says about AI for the signed-in user. `quota: null` means no monthly limit. */
export type AiStatus = {
  eligibility: "adult" | "under18" | "unknown";
  consent: boolean;
  consentVersion: string;
  quota: { limit: number; used: number; left: number } | null;
  daysRecorded: number;
  reportDays: number;
  available: boolean;
  /** Why reports cannot be made now (DV-44): no key, budget used up, or DeepSeek failing. */
  unavailableReason?: "off" | "budget" | "down" | null;
};

export type AiReport = {
  id: string;
  createdAt: string;
  periodStart: string;
  periodEnd: string;
  daysRecorded: number;
  language: string;
  summary: string;
  insights: string[];
  actions: string[];
  /** Example report from demo mode, not written by the AI. */
  sample: boolean;
};

export { aiErrorCode, aiLanguage, newIdempotencyKey, reportPeriod, type AiErrorCode } from "./ai-format";

type Account = { accountId: string };
const auth = ({ accountId }: Account) => ({ auth: true, accountId });

export const getAiStatus = (account: Account) => api<AiStatus>("/ai/status", auth(account));
export const giveAiConsent = (account: Account, version: string) =>
  api<AiStatus>("/ai/consent", { ...auth(account), method: "POST", body: { version } });
export const withdrawAiConsent = (account: Account) =>
  api<void>("/ai/consent", { ...auth(account), method: "DELETE" });
export const createAiReport = (
  account: Account,
  language: "en" | "zh-Hant",
  confirmFewDays: boolean,
  idempotencyKey: string,
) =>
  api<AiReport>("/ai/reports", {
    ...auth(account),
    method: "POST",
    body: { language, confirmFewDays },
    headers: { "Idempotency-Key": idempotencyKey },
  });
export const listAiReports = (account: Account) => api<AiReport[]>("/ai/reports", auth(account));
export const getAiReport = (account: Account, id: string) =>
  api<AiReport>("/ai/reports/" + encodeURIComponent(id), auth(account));

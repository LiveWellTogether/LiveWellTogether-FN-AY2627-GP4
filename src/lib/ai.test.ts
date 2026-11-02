import { describe, expect, it } from "vitest";
import { aiErrorCode, aiLanguage, newIdempotencyKey, reportPeriod } from "./ai-format";

// Same shape as ApiError in ./api (which cannot be imported here: it uses the @/ alias).
class ApiError extends Error {
  constructor(public status: number, message: string, public body?: unknown) {
    super(message);
  }
}

describe("aiErrorCode", () => {
  it("uses the code the API sends", () => {
    expect(aiErrorCode(new ApiError(409, "Conflict", { code: "fewDays", daysRecorded: 3 }))).toBe("fewDays");
    expect(aiErrorCode(new ApiError(403, "Forbidden", { code: "consent" }))).toBe("consent");
  });
  it("falls back on the status, and treats other failures as network problems", () => {
    expect(aiErrorCode(new ApiError(429, "Too Many Requests"))).toBe("quota");
    expect(aiErrorCode(new ApiError(502, "Bad Gateway", { code: "something else" }))).toBe("unavailable");
    expect(aiErrorCode(new ApiError(401, "Please sign in again"))).toBe("network");
    expect(aiErrorCode(new TypeError("Failed to fetch"))).toBe("network");
  });
});

describe("aiLanguage", () => {
  it("writes the report in Chinese only when the app is in Chinese", () => {
    expect(aiLanguage("zh-Hant")).toBe("zh-Hant");
    expect(aiLanguage("en")).toBe("en");
  });
});

describe("reportPeriod", () => {
  it("shows the calendar days without shifting them", () => {
    expect(reportPeriod({ periodStart: "2026-10-12", periodEnd: "2026-10-18" }, "en-GB")).toBe("12 Oct – 18 Oct");
  });
});

describe("newIdempotencyKey", () => {
  it("is accepted by the API (8 to 64 letters, digits or dashes) and differs per press", () => {
    const key = newIdempotencyKey();
    expect(key).toMatch(/^[A-Za-z0-9-]{8,64}$/);
    expect(newIdempotencyKey()).not.toBe(key);
    expect(newIdempotencyKey(0, () => 0)).toBe("0-0000000000000000");
  });
});

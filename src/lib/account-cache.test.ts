import { describe, expect, it, vi } from "vitest";
import { accountStateKey, readAccountCache } from "./account-cache";
import { emptyDay, visibleDays, type DraftMetrics } from "./wellness-model";

describe("account-owned local data", () => {
  it("never reads the unowned legacy cache or another account's history", async () => {
    const data = new Map([
      ["lw.appState", { meals: ["unowned private meal"] }],
      [accountStateKey("A"), { meals: ["A meal"] }],
    ]);
    const read = vi.fn(async (key: string) => data.get(key) ?? null);
    expect(await readAccountCache("B", read)).toBeNull();
    expect(await readAccountCache(null, read)).toBeNull();
    expect(read).toHaveBeenCalledTimes(1);
    expect(read).toHaveBeenCalledWith(accountStateKey("B"));
    expect(await readAccountCache("A", read)).toEqual({ meals: ["A meal"] });
    expect(data.get("lw.appState")).toEqual({
      meals: ["unowned private meal"],
    });
  });
});

describe("historical offline check-in", () => {
  it("overlays a historical edit and deletion after reload without mutating the baseline", () => {
    const baseline = emptyDay("2026-10-15");
    baseline.metrics = [
      {
        type: "weightKg",
        value: 55,
        unit: "kg",
        source: "manual",
        manualOverride: false,
        updatedAt: "2026-10-15T12:00:00Z",
      },
      {
        type: "waterMl",
        value: 250,
        unit: "ml",
        source: "manual",
        manualOverride: false,
        updatedAt: "2026-10-15T12:00:00Z",
      },
    ];
    const drafts: DraftMetrics[] = [
      {
        date: baseline.date,
        source: "manual",
        clearWeight: true,
        metrics: [{ type: "waterMl", value: 750 }],
      },
    ];
    const stored = JSON.parse(
      JSON.stringify({ days: { [baseline.date]: baseline }, drafts }),
    );
    const result = visibleDays(stored.days, stored.drafts, 8000)[baseline.date];
    expect(
      result.metrics.find((metric) => metric.type === "weightKg"),
    ).toBeUndefined();
    expect(
      result.metrics.find((metric) => metric.type === "waterMl")?.value,
    ).toBe(750);
    expect(baseline.metrics[0].value).toBe(55);
    expect(baseline.metrics[1].value).toBe(250);
  });
  it("applies multiple dates in order without dropping other recorded fields", () => {
    const queue: DraftMetrics[] = [
      {
        date: "2026-10-15",
        source: "manual",
        metrics: [{ type: "sleepHours", value: 8 }],
      },
      {
        date: "2026-10-16",
        source: "manual",
        metrics: [{ type: "waterMl", value: 500 }],
      },
      {
        date: "2026-10-15",
        source: "manual",
        metrics: [{ type: "waterMl", value: 250 }],
      },
    ];
    const result = visibleDays({}, queue, 8000);
    expect(result["2026-10-15"].metrics).toHaveLength(2);
    expect(result["2026-10-16"].metrics[0].value).toBe(500);
  });
});

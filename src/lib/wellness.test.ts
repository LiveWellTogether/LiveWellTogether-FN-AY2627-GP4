import { describe, expect, it } from "vitest";
import {
  dateInZone,
  formatTime,
  heightFromCm,
  heightToCm,
  weightFromKg,
  weightToKg,
  distanceFromKm,
  DEFAULT_UNITS,
  validTimeZone,
} from "./units";
import {
  applyDraft,
  emptyDay,
  scorePreview,
  validMetric,
} from "./wellness-model";
describe("unit conversions and time zone boundaries", () => {
  it("round trips metric storage without rounding it to display precision", () => {
    for (const kg of [25, 70.25, 300])
      expect(weightToKg(weightFromKg(kg, "lb"), "lb")).toBeCloseTo(kg, 8);
    for (const cm of [100, 175.5, 230])
      expect(heightToCm(heightFromCm(cm, "ft"), "ft")).toBeCloseTo(cm, 8);
    expect(distanceFromKm(1.609344, "mi")).toBeCloseTo(1);
  });
  it("uses the selected time zone at midnight and daylight-saving boundaries", () => {
    const instant = new Date("2026-03-08T07:30:00Z");
    expect(dateInZone("Asia/Hong_Kong", new Date("2026-10-15T17:00:00Z"))).toBe(
      "2026-10-16",
    );
    expect(dateInZone("America/Los_Angeles", instant)).toBe("2026-03-07");
    expect(dateInZone("America/New_York", instant)).toBe("2026-03-08");
    expect(validTimeZone("not/a-zone")).toBe(false);
    expect(
      formatTime(
        instant,
        { ...DEFAULT_UNITS, timeFormat: "24", timeZone: "UTC" },
        "en-GB",
      ),
    ).toBe("07:30");
    expect(
      formatTime(
        instant,
        { ...DEFAULT_UNITS, timeFormat: "12", timeZone: "UTC" },
        "en-GB",
      ).toLowerCase(),
    ).toContain("am");
  });
});
describe("score contract (same prototype-v1 examples as BN)", () => {
  it("does not invent a score for an empty day", () => {
    expect(scorePreview([]).value).toBeNull();
  });
  it("counts recorded zero and reweights missing components", () => {
    expect(scorePreview([{ type: "steps", value: 4000 }]).value).toBe(50);
    expect(scorePreview([{ type: "waterMl", value: 0 }]).value).toBe(0);
  });
  it("uses 40/20/20/20 for a fully recorded day", () => {
    expect(
      scorePreview([
        { type: "steps", value: 8000 },
        { type: "waterMl", value: 2000 },
        { type: "lunch", value: 2 },
        { type: "sleepHours", value: 8 },
        { type: "mood", value: 5 },
      ]).value,
    ).toBe(100);
  });
  it("keeps offline records through JSON persistence and protects phone data", () => {
    const initial = emptyDay("2026-10-16");
    const updated = applyDraft(
      initial,
      {
        date: initial.date,
        source: "manual",
        metrics: [{ type: "waterMl", value: 500 }],
      },
      8000,
    );
    expect(JSON.parse(JSON.stringify(updated)).score.value).toBe(25);
    updated.metrics[0].source = "device";
    expect(() =>
      applyDraft(
        updated,
        {
          date: initial.date,
          source: "manual",
          metrics: [{ type: "waterMl", value: 1000 }],
        },
        8000,
      ),
    ).toThrow();
    expect(
      applyDraft(
        updated,
        {
          date: initial.date,
          source: "manual",
          overrideDevice: true,
          metrics: [{ type: "waterMl", value: 1000 }],
        },
        8000,
      ).score.value,
    ).toBe(50);
  });
  it("rejects non-finite, fractional counts and out of range values", () => {
    expect(validMetric("steps", 1.5)).toBe(false);
    expect(validMetric("waterMl", 10001)).toBe(false);
    expect(validMetric("mood", 0)).toBe(false);
    expect(validMetric("weightKg", NaN)).toBe(false);
  });
});

describe("clearing a daily weight", () => {
  it("removes the cached weight idempotently without changing other daily values", () => {
    const day = applyDraft(
      emptyDay("2026-10-16"),
      {
        date: "2026-10-16",
        source: "manual",
        metrics: [
          { type: "weightKg", value: 55 },
          { type: "waterMl", value: 500 },
        ],
      },
      8000,
    );
    const removal = {
      date: day.date,
      source: "manual" as const,
      metrics: [],
      clearWeight: true,
    };
    const next = applyDraft(day, removal, 8000);
    expect(
      next.metrics.find((metric) => metric.type === "weightKg")?.value ?? 50,
    ).toBe(50);
    expect(
      next.metrics.find((metric) => metric.type === "waterMl")?.value,
    ).toBe(500);
    expect(applyDraft(next, removal, 8000).metrics).toEqual(next.metrics);
  });
  it("does not silently delete device weight", () => {
    const day = applyDraft(
      emptyDay("2026-10-16"),
      {
        date: "2026-10-16",
        source: "manual",
        metrics: [{ type: "weightKg", value: 55 }],
      },
      8000,
    );
    day.metrics[0].source = "device";
    expect(() =>
      applyDraft(
        day,
        { date: day.date, source: "manual", metrics: [], clearWeight: true },
        8000,
      ),
    ).toThrow();
  });
});

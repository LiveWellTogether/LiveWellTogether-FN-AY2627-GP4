import { describe, expect, it } from "vitest";
import {
  progressPeriod,
  summariseProgress,
  progressBars,
} from "./activity-progress";

describe("progress periods and recorded totals", () => {
  it("uses Monday weeks and previous full periods across year/leap boundaries", () => {
    expect(progressPeriod("2026-01-01", "week")).toEqual({
      from: "2025-12-29",
      to: "2026-01-01",
    });
    expect(progressPeriod("2026-01-01", "week", true)).toEqual({
      from: "2025-12-22",
      to: "2025-12-28",
    });
    expect(progressPeriod("2024-03-31", "month", true)).toEqual({
      from: "2024-02-01",
      to: "2024-02-29",
    });
  });
  it("keeps missing data distinct from a recorded zero and counts only active days", () => {
    expect(summariseProgress([], "2026-10-01", "2026-10-16")).toMatchObject({
      steps: null,
      minutes: null,
      activeDays: 0,
    });
    expect(
      summariseProgress(
        [{ date: "2026-10-16", steps: 0, activeMinutes: null }],
        "2026-10-01",
        "2026-10-16",
      ),
    ).toMatchObject({ steps: 0, minutes: null, activeDays: 0 });
    expect(
      summariseProgress(
        [
          { date: "2026-10-16", steps: 0, activeMinutes: 30 },
          { date: "2026-10-17", steps: 100, activeMinutes: 5 },
        ],
        "2026-10-01",
        "2026-10-16",
      ),
    ).toMatchObject({ steps: 0, minutes: 30, activeDays: 1 });
  });
  it("fills daily chart gaps without inflating totals and groups all-time bars by month", () => {
    const rows = [
      { date: "2026-09-30", steps: 5, activeMinutes: null },
      { date: "2026-10-02", steps: 10, activeMinutes: null },
    ];
    expect(
      progressBars(rows, "2026-10-01", "2026-10-02", "week").map(
        (bar) => bar.value,
      ),
    ).toEqual([0, 10]);
    expect(progressBars(rows, "0001-01-01", "2026-10-02", "all")).toEqual([
      { label: "2026-09", value: 5 },
      { label: "2026-10", value: 10 },
    ]);
  });
});

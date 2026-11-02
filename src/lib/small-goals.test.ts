import { describe, expect, it } from "vitest";
import { emptyDay, type Day, type MetricType } from "./wellness-model";
import { smallGoals, stepTarget } from "./small-goals";

function day(values: Partial<Record<MetricType, number>>): Day {
  const base = emptyDay("2026-10-19");
  return {
    ...base,
    metrics: Object.entries(values).map(([type, value]) => ({
      type: type as MetricType,
      value: value as number,
      unit: "",
      source: "manual",
      manualOverride: false,
      updatedAt: "2026-10-19T08:00:00Z",
    })),
  };
}

describe("small goals", () => {
  it("always gives three goals with moving first", () => {
    const goals = smallGoals(day({}), 8000);
    expect(goals).toHaveLength(3);
    expect(goals[0].id).toBe("move");
  });

  it("picks the areas furthest behind", () => {
    const goals = smallGoals(
      day({ waterMl: 500, breakfast: 2, lunch: 2, dinner: 1, sleepHours: 8, mood: 4, energy: 4 }),
      8000,
    );
    expect(goals.map((g) => g.id)).toEqual(["move", "water", "meals"]);
    expect(goals[1]).toMatchObject({ done: false, params: { left: 1500, glasses: 6 } });
    expect(goals[2].done).toBe(true);
  });

  it("asks to log sleep when it is missing", () => {
    const goals = smallGoals(
      day({ waterMl: 2000, breakfast: 2, lunch: 2, dinner: 2, mood: 3, energy: 3 }),
      8000,
    );
    expect(goals[1]).toMatchObject({ id: "sleep", titleKey: "smallGoals.sleep.logTitle" });
  });

  it("marks a short night as a tip for tonight", () => {
    const sleep = smallGoals(day({ sleepHours: 5.5, waterMl: 2500, breakfast: 2, lunch: 2, dinner: 2, mood: 3, energy: 3 }), 8000).find((g) => g.id === "sleep");
    expect(sleep).toMatchObject({ tipOnly: true, done: false });
  });

  it("does not count skipped or heavy meals as balanced", () => {
    const meals = smallGoals(day({ breakfast: 0, lunch: 3, dinner: 2, waterMl: 2000, sleepHours: 8, mood: 3, energy: 3 }), 8000).find((g) => g.id === "meals");
    expect(meals).toMatchObject({ current: 1, params: { left: 2 } });
  });
});

describe("step target", () => {
  it("uses the goal when there is little history", () => {
    expect(stepTarget(8000, [2000, 0])).toBe(8000);
  });
  it("steps up gently from a low average", () => {
    expect(stepTarget(10000, [3000, 4000, 3500, 0])).toBe(4500);
    expect(stepTarget(10000, [500, 600, 700])).toBe(3000);
  });
  it("never goes above the goal", () => {
    expect(stepTarget(8000, [9000, 9500, 10000])).toBe(8000);
  });
});

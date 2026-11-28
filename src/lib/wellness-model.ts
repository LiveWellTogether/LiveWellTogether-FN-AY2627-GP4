export type MetricType =
  | "steps"
  | "activeMinutes"
  | "sleepHours"
  | "waterMl"
  | "breakfast"
  | "lunch"
  | "dinner"
  | "mood"
  | "energy"
  | "weightKg"
  // From the phone only (Health Connect); shown in the daily log, not in the score.
  | "kcalBurned"
  | "distanceM"
  | "restingHeartRate";
export type Metric = {
  type: MetricType;
  value: number;
  unit: string;
  source: "manual" | "device";
  manualOverride: boolean;
  updatedAt: string;
};
export type Part = {
  id: string;
  weight: number;
  ratio: number | null;
  effectiveWeight: number;
  contribution: number;
};
export type Score = {
  value: number | null;
  version: string;
  availableWeight: number;
  parts: Part[];
  previous: number | null;
  change: number | null;
  changes: {
    id: string;
    previous: number;
    current: number;
    difference: number;
    wasMissing: boolean;
    missing: boolean;
  }[];
};
export type Day = { date: string; metrics: Metric[]; score: Score };
/** Overlay queued writes on each server baseline, including historical dates. */
export function visibleDays(
  days: Record<string, Day>,
  queue: DraftMetrics[],
  stepGoal: number,
): Record<string, Day> {
  const result = { ...days };
  for (const draft of queue)
    result[draft.date] = applyDraft(
      result[draft.date] ?? emptyDay(draft.date),
      draft,
      stepGoal,
    );
  return result;
}
export type DraftMetrics = {
  date: string;
  source: "manual";
  metrics: { type: MetricType; value: number }[];
  overrideDevice?: boolean;
  clearWeight?: boolean;
};
export const METRIC_UNITS: Record<MetricType, string> = {
  steps: "count",
  activeMinutes: "min",
  sleepHours: "h",
  waterMl: "ml",
  breakfast: "category",
  lunch: "category",
  dinner: "category",
  mood: "rating",
  energy: "rating",
  weightKg: "kg",
  kcalBurned: "kcal",
  distanceM: "m",
  restingHeartRate: "bpm",
};
export const METRIC_LIMITS: Record<MetricType, [number, number, boolean]> = {
  steps: [0, 200000, true],
  activeMinutes: [0, 1440, true],
  sleepHours: [0, 24, false],
  waterMl: [0, 10000, true],
  breakfast: [0, 3, true],
  lunch: [0, 3, true],
  dinner: [0, 3, true],
  mood: [1, 5, true],
  energy: [1, 5, true],
  weightKg: [25, 300, false],
  kcalBurned: [0, 20000, true],
  distanceM: [0, 300000, false],
  restingHeartRate: [20, 250, true],
};
export function validMetric(type: MetricType, value: number) {
  const [min, max, integer] = METRIC_LIMITS[type];
  return (
    Number.isFinite(value) &&
    value >= min &&
    value <= max &&
    (!integer || Number.isInteger(value))
  );
}
/** Offline preview of BN prototype-v1. Keep the contract tests in both repos aligned. */
export function scorePreview(
  metrics: Pick<Metric, "type" | "value">[],
  stepGoal = 8000,
): Omit<Score, "previous" | "change" | "changes"> {
  const v = Object.fromEntries(metrics.map((m) => [m.type, m.value]));
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const meals = [v.breakfast, v.lunch, v.dinner].filter((x) => x !== undefined);
  const rest = [
    v.sleepHours === undefined ? null : clamp(v.sleepHours / 8),
    v.mood === undefined ? null : clamp((v.mood - 1) / 4),
  ].filter((x): x is number => x !== null);
  const raw = [
    {
      id: "activity",
      weight: 40,
      ratio:
        v.steps !== undefined
          ? clamp(v.steps / Math.max(1, stepGoal))
          : v.activeMinutes !== undefined
            ? clamp(v.activeMinutes / 30)
            : null,
    },
    {
      id: "hydration",
      weight: 20,
      ratio: v.waterMl === undefined ? null : clamp(v.waterMl / 2000),
    },
    {
      id: "nutrition",
      weight: 20,
      ratio: meals.length
        ? meals.reduce((s, x) => s + [0, 0.75, 1, 0.5][x], 0) / meals.length
        : null,
    },
    {
      id: "sleepMood",
      weight: 20,
      ratio: rest.length ? rest.reduce((s, x) => s + x, 0) / rest.length : null,
    },
  ];
  const availableWeight = raw.reduce(
    (s, p) => s + (p.ratio === null ? 0 : p.weight),
    0,
  );
  const parts = raw.map((p) => ({
    ...p,
    effectiveWeight: p.ratio === null ? 0 : (p.weight / availableWeight) * 100,
    contribution:
      p.ratio === null ? 0 : ((p.ratio * p.weight) / availableWeight) * 100,
  }));
  return {
    value: availableWeight
      ? Math.round(parts.reduce((s, p) => s + p.contribution, 0))
      : null,
    availableWeight,
    parts,
    version: "prototype-v1",
  };
}
export function emptyDay(date: string): Day {
  return {
    date,
    metrics: [],
    score: { ...scorePreview([]), previous: null, change: null, changes: [] },
  };
}
export function applyDraft(
  day: Day,
  draft: DraftMetrics,
  stepGoal: number,
): Day {
  const metrics = [...day.metrics];
  if (draft.clearWeight) {
    const index = metrics.findIndex((metric) => metric.type === "weightKg");
    if (index >= 0) {
      if (metrics[index].source === "device")
        throw new Error("Device weight is read-only");
      metrics.splice(index, 1);
    }
  }
  for (const item of draft.metrics) {
    const index = metrics.findIndex((m) => m.type === item.type);
    if (
      index >= 0 &&
      metrics[index].source === "device" &&
      !draft.overrideDevice
    )
      throw new Error("Device data needs explicit override");
    const next: Metric = {
      ...item,
      unit: METRIC_UNITS[item.type],
      source: "manual",
      manualOverride: !!draft.overrideDevice,
      updatedAt: new Date().toISOString(),
    };
    if (index >= 0) metrics[index] = next;
    else metrics.push(next);
  }
  const score = scorePreview(metrics, stepGoal);
  return {
    date: draft.date,
    metrics,
    score: {
      ...score,
      previous: day.score.previous,
      change:
        score.value === null || day.score.previous === null
          ? null
          : score.value - day.score.previous,
      changes: score.parts.map((p) => {
        const previous = day.score.changes.find((c) => c.id === p.id);
        return {
          id: p.id,
          previous: previous?.previous ?? 0,
          current: p.contribution,
          difference: p.contribution - (previous?.previous ?? 0),
          wasMissing: previous?.wasMissing ?? true,
          missing: p.ratio === null,
        };
      }),
    },
  };
}

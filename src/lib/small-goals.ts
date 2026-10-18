import type { Day, MetricType } from "./wellness-model";

export type SmallGoalId = "move" | "water" | "meals" | "sleep" | "mood";

export type SmallGoal = {
  id: SmallGoalId;
  /** Translation keys under `smallGoals.<id>`; params fill the {{placeholders}}. */
  titleKey: string;
  detailKey: string;
  params: Record<string, number>;
  current: number;
  target: number;
  done: boolean;
  /** A tip for tonight that cannot be ticked off today (sleep). */
  tipOnly?: boolean;
};

export const WATER_TARGET_ML = 2000;
const GLASS_ML = 250;

function value(day: Day, type: MetricType): number | undefined {
  return day.metrics.find((m) => m.type === type)?.value;
}

const roundUp = (n: number, step: number) => Math.ceil(n / step) * step;

/**
 * Today's step target. Someone far below their goal gets a smaller step up from their own
 * recent average (+1,000, rounded to 500), so the goal feels reachable; never above the goal.
 */
export function stepTarget(stepGoal: number, recentSteps: number[]): number {
  const days = recentSteps.filter((s) => s > 0);
  if (days.length < 3) return stepGoal;
  const average = days.reduce((sum, s) => sum + s, 0) / days.length;
  return Math.min(stepGoal, Math.max(3000, roundUp(average + 1000, 500)));
}

function candidates(day: Day, stepGoal: number, recentSteps: number[]): SmallGoal[] {
  const steps = value(day, "steps") ?? 0;
  const target = stepTarget(stepGoal, recentSteps);
  const water = value(day, "waterMl") ?? 0;
  const meals = (["breakfast", "lunch", "dinner"] as const).map((m) => value(day, m));
  const balanced = meals.filter((m) => m === 1 || m === 2).length;
  const sleep = value(day, "sleepHours");
  const feelings = [value(day, "mood"), value(day, "energy")].filter((v) => v !== undefined).length;

  const left = (goal: number, now: number) => Math.max(0, goal - now);
  const list: SmallGoal[] = [
    {
      id: "move",
      titleKey: "smallGoals.move.title",
      detailKey: steps >= target ? "smallGoals.move.done" : "smallGoals.move.detail",
      params: { target, left: left(target, steps), minutes: Math.ceil(left(target, steps) / 100) },
      current: steps,
      target,
      done: steps >= target,
    },
    {
      id: "water",
      titleKey: "smallGoals.water.title",
      detailKey: water >= WATER_TARGET_ML ? "smallGoals.water.done" : "smallGoals.water.detail",
      params: {
        target: WATER_TARGET_ML,
        left: left(WATER_TARGET_ML, water),
        glasses: Math.ceil(left(WATER_TARGET_ML, water) / GLASS_ML),
      },
      current: water,
      target: WATER_TARGET_ML,
      done: water >= WATER_TARGET_ML,
    },
    {
      id: "meals",
      titleKey: "smallGoals.meals.title",
      detailKey: balanced >= 3 ? "smallGoals.meals.done" : "smallGoals.meals.detail",
      params: { left: 3 - balanced },
      current: balanced,
      target: 3,
      done: balanced >= 3,
    },
  ];
  if (sleep === undefined)
    list.push({
      id: "sleep",
      titleKey: "smallGoals.sleep.logTitle",
      detailKey: "smallGoals.sleep.logDetail",
      params: {},
      current: 0,
      target: 1,
      done: false,
    });
  else
    list.push({
      id: "sleep",
      titleKey: "smallGoals.sleep.title",
      detailKey: sleep >= 7 ? "smallGoals.sleep.done" : "smallGoals.sleep.detail",
      params: { hours: sleep },
      current: Math.min(sleep, 7),
      target: 7,
      done: sleep >= 7,
      tipOnly: sleep < 7,
    });
  list.push({
    id: "mood",
    titleKey: "smallGoals.mood.title",
    detailKey: feelings >= 2 ? "smallGoals.mood.done" : "smallGoals.mood.detail",
    params: {},
    current: feelings,
    target: 2,
    done: feelings >= 2,
  });
  return list;
}

/**
 * Three small goals for today, rule based (feature F2). Moving is always one of them; the
 * other two are the areas furthest behind today, so the advice follows what the user logs.
 * Pure function: easy to test, and the same rules can later move to the API or the AI.
 */
export function smallGoals(day: Day, stepGoal: number, recentSteps: number[] = []): SmallGoal[] {
  const [move, ...rest] = candidates(day, stepGoal, recentSteps);
  const ratio = (g: SmallGoal) => (g.done ? 2 : g.tipOnly ? 1.5 : g.current / g.target);
  const picked = rest
    .map((goal, order) => ({ goal, order }))
    .sort((a, b) => ratio(a.goal) - ratio(b.goal) || a.order - b.order)
    .slice(0, 2)
    .map((item) => item.goal);
  return [move, ...picked];
}

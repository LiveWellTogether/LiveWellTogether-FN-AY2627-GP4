import { RECIPES } from '@/data/recipes';
import { todayKey } from '@/lib/format';
import type { History } from '@/types/logs';

const POINTS_PER_GOAL = 10;
const WEEK_DAYS = 7;

/** Local dates for the last `count` days, oldest first, ending today. */
export function lastDays(count: number, from: Date = new Date()): string[] {
  const days: string[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const day = new Date(from);
    day.setDate(from.getDate() - offset);
    days.push(todayKey(day));
  }
  return days;
}

export function goalsDoneOn(history: History, dateKey: string): number {
  return history.completedByDate[dateKey]?.length ?? 0;
}

/** Day of the week (0 = Sunday) for a YYYY-MM-DD key. */
export function weekdayOf(dateKey: string): number {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

/**
 * Current streak: days in a row with at least one goal done. If nothing is done yet today,
 * the streak still counts up to yesterday, so a streak is not lost before the day ends.
 */
export function currentStreak(history: History, from: Date = new Date()): number {
  let streak = 0;
  const cursor = new Date(from);
  if (goalsDoneOn(history, todayKey(cursor)) === 0) cursor.setDate(cursor.getDate() - 1);
  while (goalsDoneOn(history, todayKey(cursor)) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function longestStreak(history: History): number {
  const dates = Object.keys(history.completedByDate)
    .filter((key) => goalsDoneOn(history, key) > 0)
    .sort();
  let best = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const key of dates) {
    const [year, month, day] = key.split('-').map(Number);
    const current = new Date(year, month - 1, day);
    const isNextDay =
      previous !== null && Math.round((current.getTime() - previous.getTime()) / 86400000) === 1;
    run = isNextDay ? run + 1 : 1;
    best = Math.max(best, run);
    previous = current;
  }
  return best;
}

export function weeklyPoints(history: History, from: Date = new Date()): number {
  return lastDays(WEEK_DAYS, from).reduce(
    (total, key) => total + goalsDoneOn(history, key) * POINTS_PER_GOAL,
    0,
  );
}

/** Low-carbon recipes logged in the last 7 days (feature F10, story US9D). */
export function planetFriendlyMeals(history: History, from: Date = new Date()): number {
  const week = new Set(lastDays(WEEK_DAYS, from));
  return history.meals.filter((meal) => {
    if (meal.kind !== 'recipe' || !week.has(meal.date)) return false;
    return RECIPES.find((recipe) => recipe.id === meal.recipeId)?.carbon === 'low';
  }).length;
}

export type BadgeId =
  | 'first_goal'
  | 'streak3'
  | 'streak7'
  | 'veg_hero'
  | 'hydrated'
  | 'mover'
  | 'planet';

export const BADGE_IDS: readonly BadgeId[] = [
  'first_goal',
  'streak3',
  'streak7',
  'veg_hero',
  'hydrated',
  'mover',
  'planet',
];

/** Badge rules (feature F8). Pure function so the rules are easy to test and later move to the API. */
export function earnedBadges(history: History, from: Date = new Date()): Set<BadgeId> {
  const earned = new Set<BadgeId>();
  const everDone = Object.keys(history.completedByDate).some((key) => goalsDoneOn(history, key) > 0);
  if (everDone) earned.add('first_goal');

  const best = longestStreak(history);
  if (best >= 3) earned.add('streak3');
  if (best >= 7) earned.add('streak7');

  const vegByDay: Record<string, number> = {};
  const waterByDay: Record<string, number> = {};
  for (const meal of history.meals) {
    vegByDay[meal.date] = (vegByDay[meal.date] ?? 0) + meal.vegPortions;
    if (meal.kind === 'water') waterByDay[meal.date] = (waterByDay[meal.date] ?? 0) + 1;
  }
  if (Object.values(vegByDay).some((count) => count >= 5)) earned.add('veg_hero');
  if (Object.values(waterByDay).some((count) => count >= 6)) earned.add('hydrated');

  const week = new Set(lastDays(WEEK_DAYS, from));
  const minutes = history.activities
    .filter((entry) => week.has(entry.date))
    .reduce((total, entry) => total + entry.minutes, 0);
  if (minutes >= 150) earned.add('mover'); // UK guidance: 150 minutes a week

  if (planetFriendlyMeals(history, from) >= 5) earned.add('planet');
  return earned;
}

import type { FilterRange, HealthSnapshot, HealthSource, StepPoint } from './types';

/** Small deterministic random number from a text seed, so sample data does not jump around. */
function seeded(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/** A full day of sample steps, between about 3,500 and 13,500. */
export function sampleDayTotal(date: Date): number {
  return Math.round(3500 + seeded(dayKey(date)) * 10000);
}

/** Share of a day's steps that fall into each hour (morning, lunch and evening peaks). */
const HOUR_WEIGHTS = [
  0, 0, 0, 0, 0, 0.01, 0.03, 0.09, 0.1, 0.05, 0.04, 0.05, 0.09, 0.08, 0.04, 0.04, 0.05, 0.1, 0.1,
  0.07, 0.04, 0.02, 0.01, 0,
];
const WEIGHT_TOTAL = HOUR_WEIGHTS.reduce((a, b) => a + b, 0);

function hourSteps(date: Date, hour: number, minutesIntoHour = 60): number {
  const total = sampleDayTotal(date);
  const noise = 0.85 + seeded(`${dayKey(date)}-${hour}`) * 0.3;
  return Math.round(((total * HOUR_WEIGHTS[hour]) / WEIGHT_TOTAL) * noise * (minutesIntoHour / 60));
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayPoints(now: Date, count: number, labelOf: (d: Date) => string): StepPoint[] {
  const points: StepPoint[] = [];
  for (let back = count - 1; back >= 0; back -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    const isToday = back === 0;
    const fraction = (now.getHours() * 60 + now.getMinutes()) / (24 * 60);
    const full = sampleDayTotal(date);
    points.push({ label: labelOf(date), steps: isToday ? Math.round(full * Math.min(1, fraction * 1.1)) : full, current: isToday });
  }
  return points;
}

function build(range: FilterRange, now: Date): StepPoint[] {
  if (range === 'day') {
    return Array.from({ length: 24 }, (_, hour) => ({
      label: String(hour),
      steps: hour > now.getHours() ? 0 : hourSteps(now, hour, hour === now.getHours() ? now.getMinutes() : 60),
      current: hour === now.getHours(),
    }));
  }
  if (range === 'week') return dayPoints(now, 7, (d) => WEEKDAYS[d.getDay()]);
  return dayPoints(now, 30, (d) => String(d.getDate()));
}

/** Sample data for the web version and for phones before health access is given. */
export const sampleSource: HealthSource = {
  isSample: true,
  async getSnapshot(range, now): Promise<HealthSnapshot> {
    const todaySteps = build('day', now).reduce((sum, p) => sum + p.steps, 0);
    return { range, points: build(range, now), todaySteps, isSample: true, updatedAt: now };
  },
};

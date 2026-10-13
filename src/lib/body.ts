/**
 * Body and activity calculations for the Dashboard. Pure functions, no React, so they are easy to test.
 * All results are estimates for general wellbeing, not medical measurements.
 */

export type Sex = 'female' | 'male' | 'other' | 'prefer_not';

export const MIN_AGE = 13; // the app is for people aged 13 and over (see the Terms of Use)

const KCAL_PER_KG_KM = 0.57; // net energy cost of walking, about 0.57 kcal per kg of body weight per km

export type BmiCategory = 'underweight' | 'normal' | 'overweight' | 'obese';

/** "YYYY-MM-DD" */
export function formatBirthDate(year: number, month: number, day: number): string {
  const pad = (n: number, size: number) => String(n).padStart(size, '0');
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

export function parseBirthDate(value: string | undefined): { year: number; month: number; day: number } | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

/** True when the date exists in the calendar, is not in the future and is not before 1900. */
export function isValidBirthDate(year: number, month: number, day: number, now: Date = new Date()): boolean {
  if (![year, month, day].every(Number.isInteger)) return false;
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return false;
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return date.getTime() <= today;
}

/** Age in whole years on the given day. Returns undefined for a missing or invalid date. */
export function ageFromBirthDate(value: string | undefined, now: Date = new Date()): number | undefined {
  const parts = parseBirthDate(value);
  if (!parts || !isValidBirthDate(parts.year, parts.month, parts.day, now)) return undefined;
  let age = now.getFullYear() - parts.year;
  const hadBirthday =
    now.getMonth() + 1 > parts.month || (now.getMonth() + 1 === parts.month && now.getDate() >= parts.day);
  if (!hadBirthday) age -= 1;
  return age;
}

/** Maps an age to the age bucket that the hidden, later-release screens still use. */
export function ageGroupFromAge(age: number): string {
  if (age < 13) return 'under13';
  if (age < 16) return '13-15';
  if (age < 18) return '16-17';
  if (age < 25) return '18-24';
  if (age < 35) return '25-34';
  if (age < 45) return '35-44';
  if (age < 55) return '45-54';
  if (age < 65) return '55-64';
  if (age < 75) return '65-74';
  return '75plus';
}

/** Body mass index = kg / m^2, rounded to 1 decimal. */
export function bmi(weightKg: number | undefined, heightCm: number | undefined): number | undefined {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return undefined;
  const metres = heightCm / 100;
  return Math.round((weightKg / (metres * metres)) * 10) / 10;
}

/** WHO adult categories. Shown as a general guide only. */
export function bmiCategory(value: number | undefined): BmiCategory | undefined {
  if (value === undefined) return undefined;
  if (value < 18.5) return 'underweight';
  if (value < 25) return 'normal';
  if (value < 30) return 'overweight';
  return 'obese';
}

/** Average stride length in metres, estimated from height. */
export function strideMetres(heightCm: number, sex: string): number {
  const factor = sex === 'male' ? 0.415 : sex === 'female' ? 0.413 : 0.414;
  return (heightCm * factor) / 100;
}

export function distanceKm(steps: number, heightCm: number, sex: string): number {
  if (steps <= 0 || heightCm <= 0) return 0;
  return (steps * strideMetres(heightCm, sex)) / 1000;
}

/** Estimated active kcal burned by walking the given steps. */
export function activeKcal(steps: number, heightCm: number, weightKg: number, sex: string): number {
  if (steps <= 0 || heightCm <= 0 || weightKg <= 0) return 0;
  return Math.round(distanceKm(steps, heightCm, sex) * weightKg * KCAL_PER_KG_KM);
}

/** Basal metabolic rate per day, Mifflin-St Jeor. */
export function bmrPerDay(weightKg: number, heightCm: number, ageYears: number, sex: string): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  const adjust = sex === 'male' ? 5 : sex === 'female' ? -161 : -78;
  return Math.max(0, Math.round(base + adjust));
}

/** Basal kcal burned so far today (fraction of the day that has passed). */
export function bmrSoFar(bmrDay: number, now: Date = new Date()): number {
  const minutes = now.getHours() * 60 + now.getMinutes();
  return Math.round((bmrDay * minutes) / (24 * 60));
}

/** The daily active kcal that matches a step goal for this body. */
export function kcalGoalForSteps(stepGoal: number, heightCm: number, weightKg: number, sex: string): number {
  return activeKcal(stepGoal, heightCm, weightKg, sex);
}

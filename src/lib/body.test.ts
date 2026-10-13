import { describe, expect, it } from 'vitest';

import {
  activeKcal,
  ageFromBirthDate,
  ageGroupFromAge,
  bmi,
  bmiCategory,
  bmrPerDay,
  bmrSoFar,
  distanceKm,
  formatBirthDate,
  isValidBirthDate,
  strideMetres,
} from './body';

describe('birth date and age', () => {
  const now = new Date(2026, 9, 13); // 13 Oct 2026

  it('formats and validates dates', () => {
    expect(formatBirthDate(1999, 3, 7)).toBe('1999-03-07');
    expect(isValidBirthDate(2000, 2, 29, now)).toBe(true); // leap year
    expect(isValidBirthDate(2001, 2, 29, now)).toBe(false);
    expect(isValidBirthDate(2000, 13, 1, now)).toBe(false);
    expect(isValidBirthDate(2027, 1, 1, now)).toBe(false); // future
    expect(isValidBirthDate(1899, 1, 1, now)).toBe(false);
    expect(isValidBirthDate(Number.NaN, 1, 1, now)).toBe(false);
  });

  it('counts whole years, including the birthday itself', () => {
    expect(ageFromBirthDate('2000-10-13', now)).toBe(26);
    expect(ageFromBirthDate('2000-10-14', now)).toBe(25);
    expect(ageFromBirthDate('2013-10-13', now)).toBe(13);
    expect(ageFromBirthDate('2013-10-14', now)).toBe(12);
    expect(ageFromBirthDate('not a date', now)).toBeUndefined();
    expect(ageFromBirthDate(undefined, now)).toBeUndefined();
  });

  it('maps ages to the old age groups', () => {
    expect(ageGroupFromAge(12)).toBe('under13');
    expect(ageGroupFromAge(13)).toBe('13-15');
    expect(ageGroupFromAge(17)).toBe('16-17');
    expect(ageGroupFromAge(30)).toBe('25-34');
    expect(ageGroupFromAge(80)).toBe('75plus');
  });
});

describe('BMI', () => {
  it('calculates kg / m^2', () => {
    expect(bmi(70, 175)).toBe(22.9);
    expect(bmi(98, 170)).toBe(33.9);
    expect(bmi(undefined, 170)).toBeUndefined();
    expect(bmi(70, 0)).toBeUndefined();
  });

  it('uses WHO categories with exact boundaries', () => {
    expect(bmiCategory(18.4)).toBe('underweight');
    expect(bmiCategory(18.5)).toBe('normal');
    expect(bmiCategory(24.9)).toBe('normal');
    expect(bmiCategory(25)).toBe('overweight');
    expect(bmiCategory(29.9)).toBe('overweight');
    expect(bmiCategory(30)).toBe('obese');
    expect(bmiCategory(undefined)).toBeUndefined();
  });
});

describe('activity estimates', () => {
  it('estimates stride, distance and kcal from steps', () => {
    expect(strideMetres(170, 'male')).toBeCloseTo(0.7055, 3);
    expect(distanceKm(10000, 170, 'male')).toBeCloseTo(7.055, 2);
    // 7.055 km x 70 kg x 0.57 = about 281 kcal
    expect(activeKcal(10000, 170, 70, 'male')).toBe(281);
  });

  it('gives zero for no steps or missing body data', () => {
    expect(activeKcal(0, 170, 70, 'male')).toBe(0);
    expect(activeKcal(5000, 0, 70, 'male')).toBe(0);
    expect(activeKcal(5000, 170, 0, 'male')).toBe(0);
  });

  it('changes when weight or height changes', () => {
    expect(activeKcal(8000, 170, 80, 'female')).toBeGreaterThan(activeKcal(8000, 170, 60, 'female'));
    expect(activeKcal(8000, 180, 70, 'male')).toBeGreaterThan(activeKcal(8000, 160, 70, 'male'));
  });

  it('calculates BMR (Mifflin-St Jeor) and the part of the day that has passed', () => {
    expect(bmrPerDay(70, 175, 30, 'male')).toBe(1649); // 700 + 1093.75 - 150 + 5, rounded
    expect(bmrPerDay(60, 165, 30, 'female')).toBe(1320); // 600 + 1031.25 - 150 - 161, rounded
    expect(bmrSoFar(1440, new Date(2026, 9, 13, 12, 0))).toBe(720);
    expect(bmrSoFar(1440, new Date(2026, 9, 13, 0, 0))).toBe(0);
  });
});

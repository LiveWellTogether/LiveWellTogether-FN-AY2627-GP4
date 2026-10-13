import type { Choice } from '@/components/choice-chips';

const keys = (group: string, values: readonly string[]): Choice[] =>
  values.map((value) => ({ value, labelKey: `options.${group}.${value}` }));

export const AGE_GROUPS = keys('age', [
  'under13',
  '13-15',
  '16-17',
  '18-24',
  '25-34',
  '35-44',
  '45-54',
  '55-64',
  '65-74',
  '75plus',
]);

export const SEX_OPTIONS = keys('sex', ['female', 'male', 'other', 'prefer_not']);

export const SMOKING_OPTIONS = keys('smoking', ['never', 'former', 'yes']);

export const GOALS = keys('goal', [
  'eat_healthier',
  'be_active',
  'save_money',
  'eat_greener',
  'build_routine',
]);

export const DIET_NEEDS = keys('diet', [
  'vegetarian',
  'vegan',
  'halal',
  'gluten_free',
  'dairy_free',
  'nut_allergy',
]);

export const BUDGETS = keys('budget', ['tight', 'moderate', 'flexible']);

export const EXERCISE_PREFERENCES = keys('exercise', ['any', 'gentle', 'seated']);

export const PRICE_LIMITS = keys('price', ['1', '2', 'any']);

export const ACTIVITY_LEVEL_CHOICES = keys('level', ['gentle', 'medium', 'active']);

export const LANGUAGE_CHOICES: Choice[] = [
  { value: 'en', label: 'English' },
  { value: 'zh-Hant', label: '繁體中文' },
];

// Profile set-up step 2 (personal preferences) and the daily step goal.
export const ACTIVITY_PREFS = keys('activityPref', ['outdoor', 'gym', 'home', 'sports', 'walking']);
export const FREQUENCIES = keys('frequency', ['low', 'medium', 'high']);
export const MAIN_GOALS = keys('mainGoal', ['lose_weight', 'keep_fit', 'build_strength', 'stay_active']);
export const STEP_GOALS = keys('stepGoal', ['5000', '8000', '10000', '12000']);

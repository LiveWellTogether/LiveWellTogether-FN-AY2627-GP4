export type Profile = {
  ageGroup: string;
  /** Optional. 'female' | 'male' | 'other' | 'prefer_not' */
  sex: string;
  /** 'never' | 'former' | 'yes' */
  smoking: string;
  goals: string[];
  dietNeeds: string[];
  budget: string;
  /** Exercise preference, not a health question: 'any' | 'gentle' | 'seated' */
  exercise: string;
  /** Optional, adults only. */
  heightCm?: number;
  weightKg?: number;
};

export type Settings = {
  largeText: boolean;
  highContrast: boolean;
  /** Colour-blind friendly palette (blue and orange instead of green and red). */
  colorBlind: boolean;
  /** Ultra-simple mode: biggest text and buttons, fewer options. */
  simpleMode: boolean;
};

export const DEFAULT_PROFILE: Profile = {
  ageGroup: '25-34',
  sex: 'prefer_not',
  smoking: 'never',
  goals: [],
  dietNeeds: [],
  budget: 'moderate',
  exercise: 'any',
};

export const DEFAULT_SETTINGS: Settings = {
  largeText: false,
  highContrast: false,
  colorBlind: false,
  simpleMode: false,
};

const YOUTH_AGE_GROUPS = ['under13', '13-15', '16-17'];

/** Under 18. Used for activity guidance and to hide optional body measurements. */
export function isYouth(ageGroup: string): boolean {
  return YOUTH_AGE_GROUPS.includes(ageGroup);
}

/** Under 16. These accounts need to be linked to a parent or guardian (coming soon). */
export function needsParent(ageGroup: string): boolean {
  return ageGroup === 'under13' || ageGroup === '13-15';
}

export function isOlderAdult(ageGroup: string): boolean {
  return ageGroup === '65-74' || ageGroup === '75plus';
}

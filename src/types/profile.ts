export type Profile = {
  avatarDataUrl?: string | null;
  displayName?: string;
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
  /** "YYYY-MM-DD". Age is always calculated from this, never typed in. */
  birthDate?: string;
  /** True once the two set-up steps are finished. Decides if the user goes to set-up or the Dashboard. */
  setupDone?: boolean;
  /** Set-up step 2: favourite ways to be active ('outdoor', 'gym', 'home', 'sports', 'walking'). */
  activityPrefs?: string[];
  /** Set-up step 2: how often the user wants to be active: 'low' | 'medium' | 'high'. */
  weeklyFrequency?: string;
  /** Set-up step 2: main goal: 'lose_weight' | 'keep_fit' | 'build_strength' | 'stay_active'. */
  mainGoal?: string;
  /** Set-up step 2: daily step target. */
  stepGoal?: number;
};

export type Settings = {
  themeMode: "light" | "dark";
  largeText: boolean;
  highContrast: boolean;
  /** Colour-blind friendly palette (blue and orange instead of green and red). */
  colorBlind: boolean;
  /** Ultra-simple mode: biggest text and buttons, fewer options. */
  simpleMode: boolean;
};

export const DEFAULT_STEP_GOAL = 8000;

export const DEFAULT_PROFILE: Profile = {
  ageGroup: "25-34",
  sex: "prefer_not",
  smoking: "never",
  goals: [],
  dietNeeds: [],
  budget: "moderate",
  exercise: "any",
  setupDone: false,
  stepGoal: DEFAULT_STEP_GOAL,
};

export const DEFAULT_SETTINGS: Settings = {
  themeMode: "light",
  largeText: false,
  highContrast: false,
  colorBlind: false,
  simpleMode: false,
};

const YOUTH_AGE_GROUPS = ["under13", "13-15", "16-17"];

/** Under 18. Used for activity guidance and to hide optional body measurements. */
export function isYouth(ageGroup: string): boolean {
  return YOUTH_AGE_GROUPS.includes(ageGroup);
}

/** Under 16 (but at least 13). These accounts need to be linked to a parent or guardian (coming soon). */
export function needsParent(ageGroup: string): boolean {
  return ageGroup === "13-15";
}

/** The app is for people aged 13 and over (see the Terms of Use), so this age group cannot continue. */
export function isBelowMinimumAge(ageGroup: string): boolean {
  return ageGroup === "under13";
}

export function isOlderAdult(ageGroup: string): boolean {
  return ageGroup === "65-74" || ageGroup === "75plus";
}

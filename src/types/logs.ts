export type MealEntry = {
  id: string;
  date: string;
  kind: 'recipe' | 'water' | 'veg' | 'custom';
  /** Free text for kind 'custom'. */
  label?: string;
  /** Recipe id for kind 'recipe'. The name is translated when displayed. */
  recipeId?: string;
  cost: number;
  vegPortions: number;
};

export type ActivityEntry = {
  id: string;
  date: string;
  activityId: string;
  minutes: number;
};

/** Everything the progress screen needs, keyed by local date (YYYY-MM-DD). */
export type History = {
  completedByDate: Record<string, string[]>;
  meals: MealEntry[];
  activities: ActivityEntry[];
};

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { todayKey } from '@/lib/format';
import { clearAllLocalAccountData } from '@/lib/session';
import { readJson, writeJson } from '@/lib/storage';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  type Profile,
  type Settings,
} from '@/types/profile';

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

type AppState = {
  profile: Profile;
  setProfile: (profile: Profile) => void;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Goal ids completed today. */
  completedGoalIds: string[];
  toggleGoal: (goalId: string) => void;
  /** Today's meal log. */
  mealLog: MealEntry[];
  addMeal: (entry: Omit<MealEntry, 'id' | 'date'>) => void;
  removeMeal: (id: string) => void;
  /** Today's activity log. */
  activityLog: ActivityEntry[];
  addActivity: (entry: Omit<ActivityEntry, 'id' | 'date'>) => void;
  exportData: () => object;
  resetAll: () => void;
};

const AppStateContext = createContext<AppState | null>(null);
const STORAGE_KEY = 'lw.appState';

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * App state for the UI-first phase. Profile and settings are saved on the device;
 * logs live in memory only. When the API exists, replace the internals with React Query
 * calls; screens keep the same hook.
 */
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>({});
  const [allMeals, setAllMeals] = useState<MealEntry[]>([]);
  const [allActivities, setAllActivities] = useState<ActivityEntry[]>([]);

  const today = todayKey();

  // Load saved profile and settings once.
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await readJson<{ profile?: Partial<Profile>; settings?: Partial<Settings> }>(
        STORAGE_KEY,
      );
      if (!active) return;
      if (saved?.profile) setProfile({ ...DEFAULT_PROFILE, ...saved.profile });
      if (saved?.settings) setSettings({ ...DEFAULT_SETTINGS, ...saved.settings });
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Save whenever they change (but only after loading, so we never overwrite saved data).
  useEffect(() => {
    if (hydrated) void writeJson(STORAGE_KEY, { profile, settings });
  }, [hydrated, profile, settings]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const toggleGoal = useCallback((goalId: string) => {
    const key = todayKey();
    setCompletedByDate((current) => {
      const done = current[key] ?? [];
      const next = done.includes(goalId) ? done.filter((id) => id !== goalId) : [...done, goalId];
      return { ...current, [key]: next };
    });
  }, []);

  const addMeal = useCallback((entry: Omit<MealEntry, 'id' | 'date'>) => {
    setAllMeals((current) => [...current, { ...entry, id: newId(), date: todayKey() }]);
  }, []);

  const removeMeal = useCallback((id: string) => {
    setAllMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const addActivity = useCallback((entry: Omit<ActivityEntry, 'id' | 'date'>) => {
    setAllActivities((current) => [...current, { ...entry, id: newId(), date: todayKey() }]);
  }, []);

  const resetAll = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    setCompletedByDate({});
    setAllMeals([]);
    setAllActivities([]);
    void clearAllLocalAccountData();
  }, []);

  const value = useMemo<AppState>(
    () => ({
      profile,
      setProfile,
      settings,
      updateSettings,
      completedGoalIds: completedByDate[today] ?? [],
      toggleGoal,
      mealLog: allMeals.filter((meal) => meal.date === today),
      addMeal,
      removeMeal,
      activityLog: allActivities.filter((activity) => activity.date === today),
      addActivity,
      exportData: () => ({
        exportedAt: new Date().toISOString(),
        profile,
        settings,
        completedGoals: completedByDate,
        mealLog: allMeals,
        activityLog: allActivities,
      }),
      resetAll,
    }),
    [
      profile,
      settings,
      completedByDate,
      allMeals,
      allActivities,
      today,
      updateSettings,
      toggleGoal,
      addMeal,
      removeMeal,
      addActivity,
      resetAll,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppState {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used inside <AppStateProvider>');
  }
  return context;
}

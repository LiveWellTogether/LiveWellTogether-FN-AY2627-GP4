import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { ageFromBirthDate, ageGroupFromAge } from '@/lib/body';
import { todayKey } from '@/lib/format';
import { clearAllLocalAccountData } from '@/lib/session';
import { readJson, writeJson } from '@/lib/storage';
import {
  DEFAULT_FAMILY,
  DEFAULT_REMINDERS,
  type FamilyGroup,
  type FamilyState,
  type PresetMessageId,
  type Reminder,
} from '@/types/features';
import type { ActivityEntry, History, MealEntry } from '@/types/logs';
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  type Profile,
  type Settings,
} from '@/types/profile';

export type { ActivityEntry, MealEntry } from '@/types/logs';

type AppState = {
  profile: Profile;
  setProfile: (profile: Profile) => void;
  /** Change some profile fields. Age group is kept in step with the birth date. */
  updateProfile: (patch: Partial<Profile>) => void;
  /** False until the saved data has been read from the device. */
  hydrated: boolean;
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  /** Goal ids completed today. */
  completedGoalIds: string[];
  toggleGoal: (goalId: string) => void;
  /** Today's meal log. */
  mealLog: MealEntry[];
  addMeal: (entry: Omit<MealEntry, 'id' | 'date'>) => void;
  updateMealLabel: (id: string, label: string) => void;
  removeMeal: (id: string) => void;
  /** Today's activity log. */
  activityLog: ActivityEntry[];
  addActivity: (entry: Omit<ActivityEntry, 'id' | 'date'>) => void;
  /** Every day, for streaks, badges and the weekly chart. */
  history: History;
  favourites: string[];
  toggleFavourite: (recipeId: string) => void;
  reminders: Reminder[];
  setReminders: (reminders: Reminder[]) => void;
  family: FamilyState;
  createFamily: (name: string) => void;
  joinFamily: (code: string) => boolean;
  leaveFamily: () => void;
  setSharePoints: (share: boolean) => void;
  sendEncouragement: (presetId: PresetMessageId) => void;
  exportData: () => object;
  resetAll: () => void;
};

const AppStateContext = createContext<AppState | null>(null);
const STORAGE_KEY = 'lw.appState';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O or 1/I, easier to read out loud
export const FAMILY_CODE_LENGTH = 6;

type SavedState = {
  profile?: Partial<Profile>;
  settings?: Partial<Settings>;
  reminders?: Reminder[];
  favourites?: string[];
  family?: FamilyState;
  completedByDate?: Record<string, string[]>;
  meals?: MealEntry[];
  activities?: ActivityEntry[];
};

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeFamilyCode(): string {
  return Array.from(
    { length: FAMILY_CODE_LENGTH },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
  ).join('');
}

/** DEMO ONLY: without a server nobody can really join. Joining a code adds these example members. */
function demoFamily(code: string): FamilyGroup {
  return {
    name: 'Demo family',
    code,
    challengeTarget: 300,
    members: [
      { id: 'me', name: 'You', points: 0, isMe: true },
      { id: 'demo-1', name: 'Priya', points: 120 },
      { id: 'demo-2', name: 'Alex', points: 90 },
      { id: 'demo-3', name: 'Frank', points: 60 },
    ],
  };
}

/**
 * App state for the UI-first phase. Everything is saved on the device.
 * When the API exists, replace the internals with React Query calls; screens keep the same hook.
 */
export function AppStateProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [reminders, setReminders] = useState<Reminder[]>(DEFAULT_REMINDERS);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [family, setFamily] = useState<FamilyState>(DEFAULT_FAMILY);
  const [hydrated, setHydrated] = useState(false);
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>({});
  const [allMeals, setAllMeals] = useState<MealEntry[]>([]);
  const [allActivities, setAllActivities] = useState<ActivityEntry[]>([]);

  const today = todayKey();

  // Load saved data once.
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await readJson<SavedState>(STORAGE_KEY);
      if (!active) return;
      if (saved?.profile) setProfile({ ...DEFAULT_PROFILE, ...saved.profile });
      if (saved?.settings) setSettings({ ...DEFAULT_SETTINGS, ...saved.settings });
      if (saved?.reminders) setReminders(saved.reminders);
      if (saved?.favourites) setFavourites(saved.favourites);
      if (saved?.family) setFamily({ ...DEFAULT_FAMILY, ...saved.family });
      if (saved?.completedByDate) setCompletedByDate(saved.completedByDate);
      if (saved?.meals) setAllMeals(saved.meals);
      if (saved?.activities) setAllActivities(saved.activities);
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Save whenever something changes (only after loading, so we never overwrite saved data).
  useEffect(() => {
    if (!hydrated) return;
    void writeJson(STORAGE_KEY, {
      profile,
      settings,
      reminders,
      favourites,
      family,
      completedByDate,
      meals: allMeals,
      activities: allActivities,
    } satisfies SavedState);
  }, [hydrated, profile, settings, reminders, favourites, family, completedByDate, allMeals, allActivities]);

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

  const updateMealLabel = useCallback((id: string, label: string) => {
    setAllMeals((current) => current.map((meal) => (meal.id === id ? { ...meal, label } : meal)));
  }, []);

  const removeMeal = useCallback((id: string) => {
    setAllMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const addActivity = useCallback((entry: Omit<ActivityEntry, 'id' | 'date'>) => {
    setAllActivities((current) => [...current, { ...entry, id: newId(), date: todayKey() }]);
  }, []);

  const toggleFavourite = useCallback((recipeId: string) => {
    setFavourites((current) =>
      current.includes(recipeId) ? current.filter((id) => id !== recipeId) : [...current, recipeId],
    );
  }, []);

  const createFamily = useCallback((name: string) => {
    setFamily((current) => ({
      ...current,
      group: {
        name: name.trim(),
        code: makeFamilyCode(),
        challengeTarget: 300,
        members: [{ id: 'me', name: 'You', points: 0, isMe: true }],
      },
      messages: [],
    }));
  }, []);

  const joinFamily = useCallback((code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (clean.length !== FAMILY_CODE_LENGTH || ![...clean].every((char) => CODE_ALPHABET.includes(char))) {
      return false;
    }
    // TODO(api): look the code up on the server. For now it joins a demo family.
    setFamily((current) => ({ ...current, group: demoFamily(clean), messages: [] }));
    return true;
  }, []);

  const leaveFamily = useCallback(() => {
    setFamily((current) => ({ ...current, group: null, messages: [] }));
  }, []);

  const setSharePoints = useCallback((share: boolean) => {
    setFamily((current) => ({ ...current, sharePoints: share }));
  }, []);

  const sendEncouragement = useCallback((presetId: PresetMessageId) => {
    setFamily((current) => ({
      ...current,
      messages: [{ id: newId(), presetId, date: todayKey() }, ...current.messages].slice(0, 20),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((current) => {
      const next = { ...current, ...patch };
      // Keep the age group (used by the later-release screens) in step with the birth date.
      const age = ageFromBirthDate(next.birthDate);
      if (age !== undefined) next.ageGroup = ageGroupFromAge(age);
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setProfile(DEFAULT_PROFILE);
    setSettings(DEFAULT_SETTINGS);
    setReminders(DEFAULT_REMINDERS);
    setFavourites([]);
    setFamily(DEFAULT_FAMILY);
    setCompletedByDate({});
    setAllMeals([]);
    setAllActivities([]);
    void clearAllLocalAccountData();
  }, []);

  const history = useMemo<History>(
    () => ({ completedByDate, meals: allMeals, activities: allActivities }),
    [completedByDate, allMeals, allActivities],
  );

  const value = useMemo<AppState>(
    () => ({
      profile,
      setProfile,
      updateProfile,
      hydrated,
      settings,
      updateSettings,
      completedGoalIds: completedByDate[today] ?? [],
      toggleGoal,
      mealLog: allMeals.filter((meal) => meal.date === today),
      addMeal,
      updateMealLabel,
      removeMeal,
      activityLog: allActivities.filter((activity) => activity.date === today),
      addActivity,
      history,
      favourites,
      toggleFavourite,
      reminders,
      setReminders,
      family,
      createFamily,
      joinFamily,
      leaveFamily,
      setSharePoints,
      sendEncouragement,
      exportData: () => ({
        exportedAt: new Date().toISOString(),
        profile,
        settings,
        reminders,
        favourites,
        family,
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
      history,
      favourites,
      reminders,
      family,
      updateProfile,
      hydrated,
      updateSettings,
      toggleGoal,
      addMeal,
      updateMealLabel,
      removeMeal,
      addActivity,
      toggleFavourite,
      createFamily,
      joinFamily,
      leaveFamily,
      setSharePoints,
      sendEncouragement,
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

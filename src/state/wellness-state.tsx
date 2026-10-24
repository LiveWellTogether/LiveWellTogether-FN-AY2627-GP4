import { AppState } from "react-native";
import {
  drainWellnessQueue,
  enqueueDraft,
  pendingDays,
  type SavedWellness,
} from "@/lib/wellness-queue";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api, ApiError } from "@/lib/api";
import { loadTokens, subscribeSession } from "@/lib/tokens";
import { dateInZone, DEFAULT_UNITS, type UnitPreferences } from "@/lib/units";
import { emptyDay, type Day, type DraftMetrics } from "@/lib/wellness-model";
import { useAppState } from "@/state/app-state";

type Saved = SavedWellness;
type WellnessState = {
  day: Day | null;
  accountId: string | null;
  preferences: UnitPreferences;
  loading: boolean;
  pending: number;
  error: "network" | "conflict" | "auth" | null;
  refresh: () => Promise<void>;
  save: (draft: DraftMetrics) => Promise<"synced" | "pending">;
  savePreferences: (
    preferences: UnitPreferences,
  ) => Promise<"synced" | "pending">;
  discardPending: (date?: string) => Promise<void>;
  pendingDrafts: DraftMetrics[];
  daysByDate: Record<string, Day>;
  cacheDay: (day: Day, accountId: string) => Promise<void>;
  exportSnapshot: (accountId: string) => Promise<Saved>;
};
const Context = createContext<WellnessState | null>(null);
const fresh = (): Saved => ({
  preferences: DEFAULT_UNITS,
  days: {},
  queue: [],
  preferencesPending: false,
});
export function accountFromToken(token: string): string | null {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
export function WellnessProvider({ children }: { children: ReactNode }) {
  const { profile } = useAppState();
  const [daysByDate, setDaysByDate] = useState<Record<string, Day>>({});
  const [day, setDay] = useState<Day | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [preferences, setPreferences] =
    useState<UnitPreferences>(DEFAULT_UNITS);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(0);
  const [pendingDrafts, setPendingDrafts] = useState<DraftMetrics[]>([]);
  const [error, setError] = useState<WellnessState["error"]>(null);
  const active = useRef(true);
  const owner = useRef<string | null>(null);
  const saved = useRef<Saved>(fresh());
  const work = useRef<Promise<unknown>>(Promise.resolve());
  const refreshing = useRef<Promise<void> | null>(null);
  const sessionVersion = useRef(0);
  const displayOwner = useRef<string | null>(null);
  const stepGoal = useRef(profile.stepGoal ?? 8000);
  useEffect(() => {
    stepGoal.current = profile.stepGoal ?? 8000;
  }, [profile.stepGoal]);

  function serial<T>(action: () => Promise<T>): Promise<T> {
    const next = work.current.catch(() => undefined).then(action);
    work.current = next;
    return next;
  }
  async function identify() {
    const version = sessionVersion.current;
    const tokens = await loadTokens();
    const id = tokens ? accountFromToken(tokens.accessToken) : null;
    let next = saved.current;
    if (id !== owner.current) {
      const raw = id ? await AsyncStorage.getItem("lw.wellness." + id) : null;
      try {
        next = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
      } catch {
        next = fresh();
      }
    }
    if (version !== sessionVersion.current)
      throw new ApiError(401, "Account changed");
    saved.current = next;
    owner.current = id;
    displayOwner.current = id;
    return id;
  }
  async function persist() {
    if (!owner.current) throw new Error("No signed-in account");
    // Do not swallow disk failures: only promise offline saving after persistence succeeds.
    await AsyncStorage.setItem(
      "lw.wellness." + owner.current,
      JSON.stringify(saved.current),
    );
  }
  function publish() {
    if (!active.current || owner.current !== displayOwner.current) return;
    const state = saved.current;
    setAccountId(owner.current);
    setPreferences(state.preferences);
    const today = dateInZone(state.preferences.timeZone);
    const preview = pendingDays(state, stepGoal.current);
    const visible = preview.days;
    if (preview.conflicts.size) setError("conflict");
    setDaysByDate(owner.current ? visible : {});
    setDay(owner.current ? (visible[today] ?? emptyDay(today)) : null);
    setPending(state.queue.length + Number(state.preferencesPending));
    setPendingDrafts([...state.queue]);
  }
  const sync = useCallback(async () => {
    if (saved.current.preferencesPending) {
      const next = await api<UnitPreferences>("/me/preferences", {
        method: "PUT",
        auth: true,
        accountId: owner.current ?? undefined,
        timeoutMs: 15000,
        body: saved.current.preferences,
      });
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      saved.current.preferences = next;
      saved.current.preferencesPending = false;
      try {
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
    }
    const conflicts = await drainWellnessQueue({
      read: () => saved.current,
      send: (draft) =>
        api<Day>("/health/metrics", {
          method: "PUT",
          auth: true,
          accountId: owner.current ?? undefined,
          timeoutMs: 15000,
          body: draft,
        }),
      commit: async (next) => {
        if (!owner.current) throw new ApiError(401, "Account changed");
        await AsyncStorage.setItem(
          "lw.wellness." + owner.current,
          JSON.stringify(next),
        );
        saved.current = next;
      },
      isConflict: (reason) =>
        reason instanceof ApiError && reason.status === 409,
    });
    if (conflicts.size) {
      const days = { ...saved.current.days };
      for (const date of conflicts) {
        days[date] = await api<Day>("/health/day?date=" + date, {
          auth: true,
          accountId: owner.current ?? undefined,
          timeoutMs: 15000,
        });
      }
      const next = { ...saved.current, days };
      if (!owner.current) throw new ApiError(401, "Account changed");
      await AsyncStorage.setItem(
        "lw.wellness." + owner.current,
        JSON.stringify(next),
      );
      saved.current = next;
    }
    return conflicts.size > 0;
  }, []);
  function report(reason: unknown) {
    const kind =
      reason instanceof ApiError && reason.status === 409
        ? "conflict"
        : reason instanceof ApiError && reason.status === 401
          ? "auth"
          : "network";
    if (active.current) setError(kind);
  }
  const refresh = useCallback(() => {
    if (refreshing.current) return refreshing.current;
    const request = serial(async () => {
      try {
        const id = await identify();
        publish();
        if (!id) {
          if (active.current) setError("auth");
          return;
        }
        const hasConflict = await sync();
        const prefs = await api<UnitPreferences>("/me/preferences", {
          auth: true,
          accountId: owner.current ?? undefined,
          timeoutMs: 15000,
        });
        saved.current.preferences = prefs;
        const date = dateInZone(prefs.timeZone);
        saved.current.days[date] = await api<Day>("/health/day?date=" + date, {
          auth: true,
          accountId: owner.current ?? undefined,
          timeoutMs: 15000,
        });
        await persist();
        if (active.current) setError(hasConflict ? "conflict" : null);
      } catch (reason) {
        report(reason);
      } finally {
        publish();
        if (active.current) setLoading(false);
      }
    });
    refreshing.current = request;
    void request.finally(() => {
      refreshing.current = null;
    });
    return request;
  }, [sync]);
  useEffect(() => {
    active.current = true;
    void refresh();
    const unsubscribe = subscribeSession(() => {
      // Immediately hide the old account while its in-flight request finishes.
      sessionVersion.current++;
      displayOwner.current = null;
      setAccountId(null);
      setDay(null);
      setDaysByDate({});
      setPending(0);
      setPendingDrafts([]);
      setError(null);
      void (refreshing.current ?? Promise.resolve()).then(() => refresh());
    });
    const foreground = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    let ticks = 0;
    const timer = setInterval(() => {
      if (AppState.currentState && AppState.currentState !== "active") return;
      ticks++;
      if (
        saved.current.queue.length ||
        saved.current.preferencesPending ||
        ticks % 4 === 0
      )
        void refresh();
    }, 15000);
    return () => {
      active.current = false;
      unsubscribe();
      foreground.remove();
      clearInterval(timer);
    };
  }, [refresh]);
  const save = (draft: DraftMetrics) =>
    serial(async () => {
      if (!accountId || (await identify()) !== accountId)
        throw new ApiError(401, "Account changed");
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      try {
        saved.current = enqueueDraft(saved.current, draft, stepGoal.current);
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
      publish();
      try {
        const hasConflict = await sync();
        setError(hasConflict ? "conflict" : null);
        publish();
        return saved.current.queue.length || saved.current.preferencesPending
          ? ("pending" as const)
          : ("synced" as const);
      } catch (reason) {
        report(reason);
        publish();
        return "pending" as const;
      }
    });
  const savePreferences = (next: UnitPreferences) =>
    serial(async () => {
      if (!accountId || (await identify()) !== accountId)
        throw new ApiError(401, "Account changed");
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      saved.current.preferences = next;
      saved.current.preferencesPending = true;
      try {
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
      publish();
      try {
        const hasConflict = await sync();
        setError(hasConflict ? "conflict" : null);
        publish();
        return saved.current.queue.length || saved.current.preferencesPending
          ? ("pending" as const)
          : ("synced" as const);
      } catch (reason) {
        report(reason);
        publish();
        return "pending" as const;
      }
    });
  const cacheDay = useCallback(
    (next: Day, expected: string) =>
      serial(async () => {
        if ((await identify()) !== expected) return;
        // Keep the server baseline; pending changes are overlaid by publish().
        saved.current.days[next.date] = next;
        await persist();
        publish();
      }),
    [],
  );
  const exportSnapshot = (expected: string) =>
    serial(async () => {
      if ((await identify()) !== expected)
        throw new ApiError(401, "Account changed");
      return JSON.parse(JSON.stringify(saved.current)) as Saved;
    });
  const discardPending = (selectedDate?: string) =>
    serial(async () => {
      if (!accountId || (await identify()) !== accountId)
        throw new ApiError(401, "Account changed");
      const nextPrefs = selectedDate
        ? saved.current.preferences
        : await api<UnitPreferences>("/me/preferences", {
            auth: true,
            accountId,
            timeoutMs: 15000,
          });
      const today = dateInZone(nextPrefs.timeZone);
      const dates = selectedDate
        ? new Set([selectedDate])
        : new Set([today, ...saved.current.queue.map((draft) => draft.date)]);
      const days = { ...saved.current.days };
      for (const date of dates) {
        days[date] = await api<Day>("/health/day?date=" + date, {
          auth: true,
          accountId,
          timeoutMs: 15000,
        });
      }
      const next: Saved = {
        preferences: nextPrefs,
        days,
        queue: selectedDate
          ? saved.current.queue.filter((draft) => draft.date !== selectedDate)
          : [],
        preferencesPending: selectedDate
          ? saved.current.preferencesPending
          : false,
      };
      // Refresh must succeed and the replacement must reach disk before any local changes are removed.
      await AsyncStorage.setItem(
        "lw.wellness." + accountId,
        JSON.stringify(next),
      );
      saved.current = next;
      publish();
      setError(null);
    });
  return (
    <Context.Provider
      value={{
        day,
        accountId,
        preferences,
        loading,
        pending,
        pendingDrafts,
        daysByDate,
        cacheDay,
        exportSnapshot,
        error,
        refresh,
        save,
        savePreferences,
        discardPending,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWellness() {
  const state = useContext(Context);
  if (!state) throw new Error("WellnessProvider is missing");
  return state;
}

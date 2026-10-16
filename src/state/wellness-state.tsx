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
import {
  applyDraft,
  visibleDays,
  emptyDay,
  type Day,
  type DraftMetrics,
} from "@/lib/wellness-model";
import { useAppState } from "@/state/app-state";

type Saved = {
  preferences: UnitPreferences;
  days: Record<string, Day>;
  queue: DraftMetrics[];
  preferencesPending: boolean;
};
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
  discardPending: () => Promise<void>;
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
    const tokens = await loadTokens();
    const id = tokens ? accountFromToken(tokens.accessToken) : null;
    if (id !== owner.current) {
      owner.current = id;
      const raw = id ? await AsyncStorage.getItem("lw.wellness." + id) : null;
      try {
        saved.current = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
      } catch {
        saved.current = fresh();
      }
    }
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
    if (!active.current) return;
    const state = saved.current;
    setAccountId(owner.current);
    setPreferences(state.preferences);
    const today = dateInZone(state.preferences.timeZone);
    let visible: Record<string, Day>;
    try {
      visible = visibleDays(state.days, state.queue, stepGoal.current);
    } catch {
      visible = { ...state.days };
      setError("conflict");
    }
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
    while (saved.current.queue.length) {
      const draft = saved.current.queue[0];
      const next = await api<Day>("/health/metrics", {
        method: "PUT",
        auth: true,
        accountId: owner.current ?? undefined,
        body: draft,
      });
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      saved.current.days[draft.date] = next;
      saved.current.queue.shift();
      try {
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
    }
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
  const refresh = useCallback(
    () =>
      serial(async () => {
        try {
          const id = await identify();
          publish();
          if (!id) {
            if (active.current) setError("auth");
            return;
          }
          await sync();
          const prefs = await api<UnitPreferences>("/me/preferences", {
            auth: true,
            accountId: owner.current ?? undefined,
          });
          saved.current.preferences = prefs;
          const date = dateInZone(prefs.timeZone);
          saved.current.days[date] = await api<Day>(
            "/health/day?date=" + date,
            { auth: true, accountId: owner.current ?? undefined },
          );
          await persist();
          if (active.current) setError(null);
        } catch (reason) {
          report(reason);
        } finally {
          publish();
          if (active.current) setLoading(false);
        }
      }),
    [sync],
  );
  useEffect(() => {
    active.current = true;
    void refresh();
    const unsubscribe = subscribeSession(() => {
      void refresh();
    });
    const timer = setInterval(() => {
      void refresh();
    }, 60000);
    return () => {
      active.current = false;
      unsubscribe();
      clearInterval(timer);
    };
  }, [refresh]);
  const save = (draft: DraftMetrics) =>
    serial(async () => {
      if (!accountId || (await identify()) !== accountId)
        throw new ApiError(401, "Account changed");
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      try {
        saved.current.days[draft.date] = applyDraft(
          saved.current.days[draft.date] ?? emptyDay(draft.date),
          draft,
          stepGoal.current,
        );
        saved.current.queue.push(draft);
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
      publish();
      try {
        await sync();
        setError(null);
        publish();
        return "synced" as const;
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
        await sync();
        setError(null);
        publish();
        return "synced" as const;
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
  const discardPending = () =>
    serial(async () => {
      if (!(await identify())) throw new ApiError(401, "Sign in first");
      const nextPrefs = await api<UnitPreferences>("/me/preferences", {
        auth: true,
        accountId: owner.current ?? undefined,
      });
      const today = dateInZone(nextPrefs.timeZone);
      const nextDay = await api<Day>("/health/day?date=" + today, {
        auth: true,
        accountId: owner.current ?? undefined,
      });
      const old: Saved = JSON.parse(JSON.stringify(saved.current));
      saved.current = {
        preferences: nextPrefs,
        days: { [today]: nextDay },
        queue: [],
        preferencesPending: false,
      };
      try {
        await persist();
      } catch (reason) {
        saved.current = old;
        throw reason;
      }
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

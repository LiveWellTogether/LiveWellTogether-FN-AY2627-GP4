import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { api } from "@/lib/api";
import { phoneHealth } from "@/lib/phone-health";
import { readJson, writeJson } from "@/lib/storage";
import { useWellness } from "@/state/wellness-state";

export type PhoneSyncState = { enabled: boolean; lastSync: string | null; lastDays: number };

const KEY = (account: string) => "lw.phoneSync." + account;
const DAYS = 7;
const AUTO_EVERY_MS = 15 * 60_000;
const OFF: PhoneSyncState = { enabled: false, lastSync: null, lastDays: 0 };

export async function loadPhoneSync(account: string): Promise<PhoneSyncState> {
  return { ...OFF, ...((await readJson<PhoneSyncState>(KEY(account))) ?? {}) };
}

export async function savePhoneSync(account: string, state: PhoneSyncState) {
  await writeJson(KEY(account), state);
}

/**
 * Reads the last 7 days of steps from the phone and uploads them (source "device").
 * Uploading the same day again is safe; a value the user typed by hand is kept by the API.
 */
export async function syncPhoneNow(account: string): Promise<PhoneSyncState> {
  const days = await phoneHealth.readDays(DAYS);
  if (days.length)
    await api("/health/daily", {
      method: "PUT",
      auth: true,
      accountId: account,
      body: {
        entries: days.map((d) => ({
          date: d.date,
          steps: Math.min(200000, d.steps),
          ...(d.distanceM !== undefined ? { distanceM: Math.min(300000, d.distanceM) } : {}),
        })),
      },
    });
  const next: PhoneSyncState = { enabled: true, lastSync: new Date().toISOString(), lastDays: days.length };
  await savePhoneSync(account, next);
  return next;
}

/** Keeps phone steps up to date: syncs when the app opens or comes back, at most every 15 minutes. */
export function useAutoPhoneSync() {
  const { accountId, refresh } = useWellness();
  useEffect(() => {
    if (!accountId || phoneHealth.kind === null) return;
    let busy = false;
    const run = async () => {
      if (busy) return;
      busy = true;
      try {
        const state = await loadPhoneSync(accountId);
        const age = state.lastSync ? Date.now() - new Date(state.lastSync).getTime() : Infinity;
        if (state.enabled && age > AUTO_EVERY_MS) {
          await syncPhoneNow(accountId);
          await refresh();
        }
      } catch {
        // Offline or permission removed: try again next time.
      } finally {
        busy = false;
      }
    };
    void run();
    const sub = AppState.addEventListener("change", (s) => s === "active" && void run());
    return () => sub.remove();
  }, [accountId, refresh]);
}

/** Latest heart rate from the phone when phone sync is on; null otherwise or when there is none. */
export function usePhoneHeartRate() {
  const { accountId, day } = useWellness();
  const [state, setState] = useState<{ enabled: boolean; bpm: number | null }>({ enabled: false, bpm: null });
  useEffect(() => {
    if (!accountId || phoneHealth.kind === null) return;
    let active = true;
    void (async () => {
      const sync = await loadPhoneSync(accountId);
      const rate = sync.enabled ? await phoneHealth.latestHeartRate() : null;
      if (active) setState({ enabled: sync.enabled, bpm: rate?.bpm ?? null });
    })();
    return () => {
      active = false;
    };
  }, [accountId, day]);
  return state;
}

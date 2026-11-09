import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { clearReminders } from "@/lib/reminders";

const TOKENS_KEY = "lw.tokens";
const DEVICE_KEY = "lw.deviceId";
const sessionListeners = new Set<() => void>();
export function subscribeSession(listener: () => void) {
  sessionListeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === TOKENS_KEY || event.key === null) listener();
  };
  if (Platform.OS === "web" && typeof window !== "undefined")
    window.addEventListener("storage", onStorage);
  return () => {
    sessionListeners.delete(listener);
    if (Platform.OS === "web" && typeof window !== "undefined")
      window.removeEventListener("storage", onStorage);
  };
}
export const WEB_SESSION_DAYS = 30;
export function tokenAccountId(token: string): string | null {
  try {
    const value = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return typeof value.sub === "string" ? value.sub : null;
  } catch {
    return null;
  }
}

export type StoredTokens = {
  accessToken: string;
  refreshToken: string;
  /** When the access token stops working (ms). */
  accessExpiresAt: number;
  /** Web only: the sign-in ends 30 days after the first sign-in and 2FA. Phones never expire. */
  sessionEndsAt?: number;
};

export const platformName: "native" | "web" =
  Platform.OS === "web" ? "web" : "native";

// Tokens live in the secure store on a phone (Keychain / Keystore). Browsers have no secure store,
// so the web version uses localStorage. That is weaker and is only meant for development and demos.
async function secureGet(key: string): Promise<string | null> {
  try {
    if (Platform.OS === "web")
      return typeof localStorage === "undefined"
        ? null
        : localStorage.getItem(key);
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function secureSet(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === "web") localStorage.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch {
    // Storage can fail in private browsing; the user simply has to sign in again next time.
  }
}

async function secureRemove(key: string): Promise<void> {
  try {
    if (Platform.OS === "web") localStorage.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  } catch {
    // ignore
  }
}

export async function loadTokens(): Promise<StoredTokens | null> {
  const raw = await secureGet(TOKENS_KEY);
  if (!raw) return null;
  try {
    const tokens = JSON.parse(raw) as StoredTokens;
    if (tokens.sessionEndsAt && tokens.sessionEndsAt < Date.now()) {
      await clearTokens();
      return null;
    }
    return tokens;
  } catch {
    return null;
  }
}

export async function saveTokens(
  tokens: { accessToken: string; refreshToken: string; expiresIn: number },
  keepSessionEnd?: number,
): Promise<StoredTokens> {
  const previous = await loadTokens();
  const sessionEndsAt =
    platformName === "web"
      ? (keepSessionEnd ??
        previous?.sessionEndsAt ??
        Date.now() + WEB_SESSION_DAYS * 86_400_000)
      : undefined;
  const stored: StoredTokens = {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    accessExpiresAt: Date.now() + tokens.expiresIn * 1000 - 10_000,
    sessionEndsAt,
  };
  await secureSet(TOKENS_KEY, JSON.stringify(stored));
  sessionListeners.forEach((listener) => listener());
  return stored;
}

export async function clearTokens(): Promise<void> {
  await secureRemove(TOKENS_KEY);
  // The session has ended: the next account on this phone must not get these reminders.
  await clearReminders();
  sessionListeners.forEach((listener) => listener());
}

function randomId(): string {
  const cryptoApi = (globalThis as { crypto?: { randomUUID?: () => string } })
    .crypto;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

/**
 * A random id for this install. It is kept in AsyncStorage on purpose: deleting the app clears it,
 * so a reinstall is a new device and asks for the email code again. (The iOS Keychain would survive.)
 */
export async function getDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(DEVICE_KEY);
  if (existing && existing.length >= 16) return existing;
  const created = randomId();
  await AsyncStorage.setItem(DEVICE_KEY, created);
  return created;
}

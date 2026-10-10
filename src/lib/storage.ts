import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Small wrapper around AsyncStorage. Never throws: storage can be unavailable
 * (private browsing, full disk), and the app must keep working without it.
 * Do NOT store tokens here. Use expo-secure-store for tokens on mobile when the API exists.
 */
export async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function writeJson(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore: preference simply will not persist
  }
}

export async function removeKey(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // ignore
  }
}

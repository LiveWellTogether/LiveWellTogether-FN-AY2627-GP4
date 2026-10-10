import { readJson, removeKey, writeJson } from '@/lib/storage';

const EMAIL_KEY = 'lw.rememberedEmail';
const SESSION_KEY = 'lw.session';
export const KEEP_SIGNED_IN_DAYS = 30;

type StoredSession = { email: string; keepUntil: number };

/** "Remember my email": only the email address is stored, never the password. */
export async function getRememberedEmail(): Promise<string> {
  return (await readJson<string>(EMAIL_KEY)) ?? '';
}

export async function setRememberedEmail(email: string | null): Promise<void> {
  if (email) await writeJson(EMAIL_KEY, email);
  else await removeKey(EMAIL_KEY);
}

/** "Keep me signed in": remember that this device was signed in, for 7 days. */
export async function startSession(email: string, keepSignedIn: boolean): Promise<void> {
  if (!keepSignedIn) {
    await removeKey(SESSION_KEY);
    return;
  }
  const keepUntil = Date.now() + KEEP_SIGNED_IN_DAYS * 24 * 60 * 60 * 1000;
  await writeJson(SESSION_KEY, { email, keepUntil } satisfies StoredSession);
}

export async function hasValidSession(): Promise<boolean> {
  const session = await readJson<StoredSession>(SESSION_KEY);
  return session !== null && session.keepUntil > Date.now();
}

export async function endSession(): Promise<void> {
  await removeKey(SESSION_KEY);
}

export async function clearAllLocalAccountData(): Promise<void> {
  await removeKey(SESSION_KEY);
  await removeKey(EMAIL_KEY);
}

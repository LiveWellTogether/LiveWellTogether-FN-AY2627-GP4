import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  deleteUser as deleteFirebaseUser,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from "firebase/auth";

import { api, ApiError } from "@/lib/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import { firebaseAuth } from "@/lib/firebase";
import {
  googleSignInSupported,
  signInToFirebaseWithGoogle,
  signOutOfGoogle,
} from "@/lib/google-sign-in";
import {
  clearTokens,
  getDeviceId,
  loadTokens,
  platformName,
  saveTokens,
  tokenAccountId,
} from "@/lib/tokens";

export type SessionOutcome =
  | { status: "signedIn" }
  /** The user closed the Google account picker. */
  | { status: "cancelled" }
  | {
      status: "twoFactor";
      challengeId: string;
      expiresInMinutes: number;
      /** Only for the demo account when the API runs in demo mode on a developer's computer. */
      demoCode?: string;
    };

type SessionResponse =
  | {
      twoFactorRequired: false;
      accessToken: string;
      refreshToken: string;
      expiresIn: number;
    }
  | {
      twoFactorRequired: true;
      challengeId: string;
      expiresInMinutes: number;
      demoCode?: string;
    };

/** Sign-in step 2: show our API the Firebase token. It answers with tokens, or asks for the emailed code. */
export async function startBackendSession(): Promise<SessionOutcome> {
  const user = firebaseAuth.currentUser;
  if (!user) throw new ApiError(401, "Not signed in");
  const result = await api<SessionResponse>("/auth/session", {
    method: "POST",
    body: {
      idToken: await user.getIdToken(true),
      deviceId: await getDeviceId(),
      platform: platformName,
      ...(Platform.OS === 'ios' || Platform.OS === 'android' ? { nativeOS: Platform.OS, modelName: Device.modelName ?? undefined } : {}),
    },
  });
  if (result.twoFactorRequired) {
    return {
      status: "twoFactor",
      challengeId: result.challengeId,
      expiresInMinutes: result.expiresInMinutes,
      ...(result.demoCode ? { demoCode: result.demoCode } : {}),
    };
  }
  await saveTokens(result);
  return { status: "signedIn" };
}

/** Sign-in step 3 (new device only): the 6 digit code from the email. */
export async function verifyTwoFactor(
  challengeId: string,
  code: string,
): Promise<void> {
  const tokens = await api<{
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
  }>("/auth/2fa/verify", {
    method: "POST",
    body: { challengeId, code },
  });
  await saveTokens(tokens);
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<SessionOutcome> {
  await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return startBackendSession();
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<SessionOutcome> {
  await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
  return startBackendSession();
}

/** Google sign-in: a popup on the web, the account picker on a phone. It also creates new accounts. */
export async function signInWithGoogle(): Promise<SessionOutcome> {
  if (!(await signInToFirebaseWithGoogle())) return { status: "cancelled" };
  return startBackendSession();
}

export const googleSignInAvailable = googleSignInSupported;

/** True when this device holds tokens that are still valid, so the user can go straight in. */
export async function hasSignedInSession(): Promise<boolean> {
  return (await loadTokens()) !== null;
}

export async function signOutCurrentDevice(): Promise<void> {
  const stored = await loadTokens();
  if (stored)
    await api("/auth/logout", {
      method: "POST",
      body: { refreshToken: stored.refreshToken },
    }).catch(() => undefined);
  await clearLocalSession();
}

/** Only clear this device after the server confirms that every session was revoked. */
export async function signOutEverywhere(): Promise<void> {
  await api("/auth/logout-all", { method: "POST", auth: true });
  await clearLocalSession();
}

export async function clearLocalSession(): Promise<void> {
  await clearTokens();
  await firebaseSignOut(firebaseAuth).catch(() => undefined);
  await signOutOfGoogle().catch(() => undefined);
}

export type TrustedDevice = {
  browser?: string | null;
  operatingSystem?: string | null;
  modelName?: string | null;
  id: string;
  platform: string;
  createdAt: string;
  expiresAt: string | null;
  current: boolean;
};

export function listTrustedDevices(): Promise<TrustedDevice[]> {
  return api("/auth/devices", { auth: true });
}

export function removeTrustedDevice(id: string): Promise<void> {
  return api("/auth/devices/" + encodeURIComponent(id), {
    method: "DELETE",
    auth: true,
  });
}

/** Privacy centre: delete the account and its data on the server, then sign out here. */
export async function deleteAccount(): Promise<void> {
  const tokens = await loadTokens();
  const accountId = tokens ? tokenAccountId(tokens.accessToken) : null;
  await api("/me", { method: "DELETE", auth: true });
  if (accountId) await AsyncStorage.removeItem("lw.wellness." + accountId);
  await clearTokens();
  await deleteFirebaseUser(firebaseAuth.currentUser!).catch(() => undefined);
  await firebaseSignOut(firebaseAuth).catch(() => undefined);
  await signOutOfGoogle().catch(() => undefined);
}

/** The answer is the same for every email, so nobody can find out who is registered. */
export async function requestPasswordReset(email: string): Promise<void> {
  await api("/auth/forgot-password", {
    method: "POST",
    body: { email: email.trim() },
  });
}

/** Used by the page that the reset email links to. */
export async function finishPasswordReset(
  oobCode: string,
  newPassword: string,
): Promise<void> {
  await confirmPasswordReset(firebaseAuth, oobCode, newPassword);
}

/** Readable text for the common sign-in errors, without telling an attacker which part was wrong. */
export function authErrorKey(
  error: unknown,
):
  | "auth.errors.credentials"
  | "auth.errors.emailInUse"
  | "auth.errors.weakPassword"
  | "auth.errors.network"
  | "auth.errors.generic" {
  const code = (error as { code?: string }).code ?? "";
  if (code === "auth/email-already-in-use") return "auth.errors.emailInUse";
  if (code === "auth/weak-password") return "auth.errors.weakPassword";
  if (
    [
      "auth/invalid-credential",
      "auth/wrong-password",
      "auth/user-not-found",
      "auth/invalid-email",
    ].includes(code)
  ) {
    return "auth.errors.credentials";
  }
  if (
    code === "auth/network-request-failed" ||
    (error instanceof TypeError && /fetch|network/i.test(error.message))
  ) {
    return "auth.errors.network";
  }
  return "auth.errors.generic";
}

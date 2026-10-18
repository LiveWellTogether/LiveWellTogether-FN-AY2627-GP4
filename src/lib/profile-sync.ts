import { api } from "@/lib/api";
import type { Profile } from "@/types/profile";

type ServerProfile = {
  avatarDataUrl: string | null;
  displayName: string | null;
  birthDate: string | null;
  sex: string | null;
  heightCm: number | null;
  weightKg: number | null;
  activityPrefs: string[];
  weeklyFrequency: string | null;
  mainGoal: string | null;
  stepGoal: number;
  setupDone: boolean;
};

/** Sends the changed profile fields to the server. Best effort: the app keeps working offline. */
export async function pushProfile(patch: Partial<Profile>): Promise<void> {
  const body: Record<string, unknown> = {};
  if (patch.displayName !== undefined)
    body.displayName = patch.displayName.trim();
  if (patch.birthDate !== undefined) body.birthDate = patch.birthDate;
  if (patch.sex !== undefined) body.sex = patch.sex;
  if (patch.heightCm !== undefined) body.heightCm = patch.heightCm;
  if (patch.weightKg !== undefined) body.weightKg = patch.weightKg;
  if (patch.activityPrefs !== undefined)
    body.activityPrefs = patch.activityPrefs;
  if (patch.weeklyFrequency !== undefined)
    body.weeklyFrequency = patch.weeklyFrequency;
  if (patch.mainGoal !== undefined) body.mainGoal = patch.mainGoal;
  if (patch.stepGoal !== undefined) body.stepGoal = patch.stepGoal;
  if (patch.setupDone !== undefined) body.setupDone = patch.setupDone;
  if (Object.keys(body).length === 0) return;
  try {
    await api("/me/profile", { method: "PUT", auth: true, body });
  } catch {
    // The change is already saved on this device; it will be sent with the next change.
  }
}

/** After sign-in: if the account already has a profile (set up on another device), use it here too. */
export async function pullProfile(): Promise<Partial<Profile> | null> {
  try {
    const me = await api<{ profile: ServerProfile | null }>("/me", {
      auth: true,
    });
    const p = me.profile;
    if (!p || !p.setupDone) return null;
    return {
      avatarDataUrl: p.avatarDataUrl,
      displayName: p.displayName ?? undefined,
      birthDate: p.birthDate ? p.birthDate.slice(0, 10) : undefined,
      sex: p.sex ?? undefined,
      heightCm: p.heightCm ?? undefined,
      weightKg: p.weightKg ?? undefined,
      activityPrefs: p.activityPrefs,
      weeklyFrequency: p.weeklyFrequency ?? undefined,
      mainGoal: p.mainGoal ?? undefined,
      stepGoal: p.stepGoal,
      setupDone: true,
    };
  } catch {
    return null;
  }
}

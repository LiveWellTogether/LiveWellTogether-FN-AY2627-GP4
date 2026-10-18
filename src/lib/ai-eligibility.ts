import { ageFromBirthDate } from "./body";
import type { Profile } from "@/types/profile";

/** Local UI gate only. A real AI endpoint must independently enforce eligibility. */
export function aiEligibility(
  profile: Pick<Profile, "birthDate" | "ageGroup">,
  now = new Date(),
): "adult" | "under18" | "unknown" {
  const youth = ["under13", "13-15", "16-17"].includes(profile.ageGroup);
  const age = ageFromBirthDate(profile.birthDate, now);
  if (youth || (age !== undefined && age < 18)) return "under18";
  if (profile.birthDate) return age === undefined ? "unknown" : "adult";
  return [
    "18-24",
    "25-34",
    "35-44",
    "45-54",
    "55-64",
    "65-74",
    "75plus",
  ].includes(profile.ageGroup)
    ? "adult"
    : "unknown";
}

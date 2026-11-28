import type { PhoneHealth } from "./types";
export type { PhoneDay, PhoneHealth } from "./types";

/** Web and other platforms: browsers cannot read phone health data. */
export const phoneHealth: PhoneHealth = {
  kind: null,
  isAvailable: async () => false,
  requestAccess: async () => false,
  readDays: async () => [],
  latestHeartRate: async () => null,
  readSleep: async () => [],
};

import { localDay, type PhoneDay, type PhoneHealth } from "./types";
export type { PhoneDay, PhoneHealth } from "./types";

type HealthKit = typeof import("@kingstinct/react-native-healthkit");

// Loaded on first use, so Expo Go (which has no HealthKit module) still starts.
let cached: HealthKit | null = null;
function hk(): HealthKit {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  cached ??= require("@kingstinct/react-native-healthkit") as HealthKit;
  return cached;
}

const STEPS = "HKQuantityTypeIdentifierStepCount";
const DISTANCE = "HKQuantityTypeIdentifierDistanceWalkingRunning";
const HEART = "HKQuantityTypeIdentifierHeartRate";

async function dayTotal(
  id: typeof STEPS | typeof DISTANCE,
  start: Date,
  end: Date,
): Promise<number | undefined> {
  const result = await hk().queryStatisticsForQuantity(id, ["cumulativeSum"], {
    filter: { date: { startDate: start, endDate: end } },
  });
  return result.sumQuantity?.quantity;
}

/** iPhone: Apple Health through HealthKit. Read only. Apple totals steps from all sources once. */
export const phoneHealth: PhoneHealth = {
  kind: "appleHealth",
  isAvailable: async () => {
    try {
      return hk().isHealthDataAvailable();
    } catch {
      return false;
    }
  },
  requestAccess: async () => {
    try {
      // Apple never says whether reading was allowed; a refused read simply returns no data.
      return await hk().requestAuthorization({ toRead: [STEPS, DISTANCE, HEART] });
    } catch {
      return false;
    }
  },
  readDays: async (days) => {
    const result: PhoneDay[] = [];
    for (let offset = days - 1; offset >= 0; offset--) {
      const { start, end, key } = localDay(offset);
      const steps = await dayTotal(STEPS, start, end).catch(() => undefined);
      if (steps === undefined) continue;
      const distance = await dayTotal(DISTANCE, start, end).catch(() => undefined);
      result.push({
        date: key,
        steps: Math.round(steps),
        distanceM: distance === undefined ? undefined : Math.round(distance),
      });
    }
    return result;
  },
  latestHeartRate: async () => {
    try {
      const sample = await hk().getMostRecentQuantitySample(HEART, "count/min");
      if (!sample || Date.now() - sample.startDate.getTime() > 24 * 3600_000) return null;
      return { bpm: Math.round(sample.quantity), at: sample.startDate };
    } catch {
      return null;
    }
  },
  // Sleep from Apple Health is not read yet: the iPhone build needs a paid Apple developer account.
  readSleep: async () => [],
};

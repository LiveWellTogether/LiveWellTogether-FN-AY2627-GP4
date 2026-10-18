import { localDay, type PhoneDay, type PhoneHealth } from "./types";
export type { PhoneDay, PhoneHealth } from "./types";

type HealthConnect = typeof import("react-native-health-connect");

// Loaded on first use, so Expo Go (which has no Health Connect module) still starts.
let cached: HealthConnect | null = null;
function hc(): HealthConnect {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  cached ??= require("react-native-health-connect") as HealthConnect;
  return cached;
}

let ready: Promise<boolean> | null = null;
function init() {
  ready ??= Promise.resolve()
    .then(() => hc().getSdkStatus())
    .then((status) => status === hc().SdkAvailabilityStatus.SDK_AVAILABLE && hc().initialize())
    .catch(() => false);
  return ready;
}

const between = (start: Date, end: Date) => ({
  operator: "between" as const,
  startTime: start.toISOString(),
  endTime: end.toISOString(),
});

/** Android: Health Connect. Read only. Aggregates remove duplicates between apps. */
export const phoneHealth: PhoneHealth = {
  kind: "healthConnect",
  isAvailable: init,
  requestAccess: async () => {
    if (!(await init())) return false;
    try {
      await hc().requestPermission([
        { accessType: "read", recordType: "Steps" },
        { accessType: "read", recordType: "Distance" },
        { accessType: "read", recordType: "HeartRate" },
      ]);
      const granted = await hc().getGrantedPermissions();
      return granted.some((p) => "recordType" in p && p.recordType === "Steps");
    } catch {
      return false;
    }
  },
  readDays: async (days) => {
    if (!(await init())) return [];
    const result: PhoneDay[] = [];
    for (let offset = days - 1; offset >= 0; offset--) {
      const { start, end, key } = localDay(offset);
      const steps = await hc().aggregateRecord({
        recordType: "Steps",
        timeRangeFilter: between(start, end),
      });
      const distance = await hc().aggregateRecord({
        recordType: "Distance",
        timeRangeFilter: between(start, end),
      }).catch(() => null);
      if (!steps.dataOrigins.length) continue; // no record that day
      result.push({
        date: key,
        steps: Math.round(steps.COUNT_TOTAL),
        distanceM: distance?.DISTANCE ? Math.round(distance.DISTANCE.inMeters) : undefined,
      });
    }
    return result;
  },
  latestHeartRate: async () => {
    if (!(await init())) return null;
    try {
      const end = new Date();
      const start = new Date(end.getTime() - 24 * 3600_000);
      const { records } = await hc().readRecords("HeartRate", {
        timeRangeFilter: between(start, end),
        ascendingOrder: false,
        pageSize: 1,
      });
      const sample = records[0]?.samples?.[records[0].samples.length - 1];
      return sample ? { bpm: Math.round(sample.beatsPerMinute), at: new Date(sample.time) } : null;
    } catch {
      return null;
    }
  },
};

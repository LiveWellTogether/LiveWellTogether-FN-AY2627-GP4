/** Steps (and walking distance, when the phone has it) for one local calendar day. */
export type PhoneDay = {
  date: string;
  steps: number;
  distanceM?: number;
  /** Total kcal burned that day (resting and active), when a watch or app wrote it. */
  kcalBurned?: number;
  /** Average resting heart rate that day, when a watch wrote it. */
  restingHeartRate?: number;
};

/**
 * Health data on the phone: Apple Health (HealthKit) on iPhone, Health Connect on Android.
 * Read only: the app never writes to the phone's health store. On the web nothing is available.
 */
export interface PhoneHealth {
  /** "appleHealth", "healthConnect", or null when this device has no health store. */
  readonly kind: "appleHealth" | "healthConnect" | null;
  isAvailable(): Promise<boolean>;
  /** Shows the system permission screen. True when the user allowed reading steps. */
  requestAccess(): Promise<boolean>;
  /** The last `days` local days, oldest first, including today so far. */
  readDays(days: number): Promise<PhoneDay[]>;
  /** The latest heart rate in the last 24 hours, or null. */
  latestHeartRate(): Promise<{ bpm: number; at: Date } | null>;
  /** Hours asleep for each of the last `days` local days, counted on the day the user woke up. */
  readSleep(days: number): Promise<PhoneSleep[]>;
}

/** Hours asleep for one local calendar day (the day the user woke up). */
export type PhoneSleep = { date: string; hours: number };

/** A sleep session from the phone. Stages are optional; some watches only send start and end. */
export type SleepSession = {
  start: Date;
  end: Date;
  stages?: { start: Date; end: Date; stage: number }[];
};

// Health Connect sleep stages that are not sleep: awake, out of bed, awake in bed.
const NOT_ASLEEP = new Set([1, 3, 7]);

/** Local midnight `offset` days ago, and its YYYY-MM-DD key in the phone's time zone. */
export function localDay(offset: number, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
  return { start, end, key };
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/**
 * Hours asleep per day, oldest first. A night belongs to the day the user woke up, so a sleep
 * from 23:00 to 07:00 counts for the morning's date. Awake stages are left out when the watch
 * sends stages. Rounded to 0.1 hour and at most 24 hours, the limits of the sleep metric.
 */
export function sleepHoursByDay(sessions: SleepSession[], days: number, now = new Date()): PhoneSleep[] {
  const keys = new Set(Array.from({ length: days }, (_, offset) => localDay(offset, now).key));
  const totals = new Map<string, number>();
  for (const session of sessions) {
    const key = dayKey(session.end);
    if (!keys.has(key)) continue;
    const ms = session.stages?.length
      ? session.stages
          .filter((stage) => !NOT_ASLEEP.has(stage.stage))
          .reduce((sum, stage) => sum + Math.max(0, stage.end.getTime() - stage.start.getTime()), 0)
      : Math.max(0, session.end.getTime() - session.start.getTime());
    totals.set(key, (totals.get(key) ?? 0) + ms);
  }
  return [...totals]
    .filter(([, ms]) => ms > 0)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, ms]) => ({ date, hours: Math.min(24, Math.round(ms / 360_000) / 10) }));
}

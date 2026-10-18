/** Steps (and walking distance, when the phone has it) for one local calendar day. */
export type PhoneDay = { date: string; steps: number; distanceM?: number };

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
}

/** Local midnight `offset` days ago, and its YYYY-MM-DD key in the phone's time zone. */
export function localDay(offset: number, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  const key = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
  return { start, end, key };
}

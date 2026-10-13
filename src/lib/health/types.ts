export type FilterRange = 'day' | 'week' | 'month';

/** One bar on a chart: an hour (day view) or a calendar day (week and month view). */
export type StepPoint = {
  /** Short label for the axis, such as "6" (hour) or "Tue" / "13". */
  label: string;
  steps: number;
  /** True for the hour or day that is still in progress. */
  current?: boolean;
};

export type HealthSnapshot = {
  range: FilterRange;
  points: StepPoint[];
  /** Steps so far today, whatever range is shown. */
  todaySteps: number;
  /** True when the numbers are sample data (web, or no health permission yet). */
  isSample: boolean;
  updatedAt: Date;
};

/** A place that steps can come from. HealthKit and Health Connect implement this later. */
export interface HealthSource {
  readonly isSample: boolean;
  getSnapshot(range: FilterRange, now: Date): Promise<HealthSnapshot>;
}

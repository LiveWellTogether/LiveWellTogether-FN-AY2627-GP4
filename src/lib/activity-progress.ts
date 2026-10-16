export type ProgressRange = "all" | "day" | "week" | "month";
export type ProgressDay = {
  date: string;
  steps: number | null;
  activeMinutes: number | null;
};

export function progressPeriod(
  today: string,
  range: ProgressRange,
  previous = false,
) {
  const end = new Date(today + "T12:00:00Z");
  const start = new Date(end);
  if (range === "all") return { from: "0001-01-01", to: today };
  if (range === "week")
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  if (range === "month") start.setUTCDate(1);
  if (previous) {
    end.setTime(start.getTime());
    end.setUTCDate(end.getUTCDate() - 1);
    if (range === "month") start.setUTCMonth(start.getUTCMonth() - 1);
    else start.setUTCDate(start.getUTCDate() - (range === "week" ? 7 : 1));
  }
  return {
    from: start.toISOString().slice(0, 10),
    to: end.toISOString().slice(0, 10),
  };
}

export function summariseProgress(
  rows: ProgressDay[],
  from: string,
  to: string,
) {
  const days = rows.filter((row) => row.date >= from && row.date <= to);
  return {
    days,
    steps: days.some((day) => day.steps !== null)
      ? days.reduce((sum, day) => sum + (day.steps ?? 0), 0)
      : null,
    minutes: days.some((day) => day.activeMinutes !== null)
      ? days.reduce((sum, day) => sum + (day.activeMinutes ?? 0), 0)
      : null,
    activeDays: days.filter(
      (day) => (day.steps ?? 0) > 0 || (day.activeMinutes ?? 0) > 0,
    ).length,
  };
}

export function progressBars(
  rows: ProgressDay[],
  from: string,
  to: string,
  range: ProgressRange,
) {
  if (range === "all") {
    const months = new Map<string, number>();
    for (const row of rows)
      if (row.date <= to) {
        const key = row.date.slice(0, 7);
        months.set(key, (months.get(key) ?? 0) + (row.steps ?? 0));
      }
    return [...months]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, value]) => ({ label, value }));
  }
  const values = new Map(rows.map((row) => [row.date, row.steps ?? 0]));
  const bars = [];
  for (
    let date = new Date(from + "T12:00:00Z");
    date.toISOString().slice(0, 10) <= to;
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const key = date.toISOString().slice(0, 10);
    bars.push({
      label: key.slice(5),
      value: values.get(key) ?? 0,
      current: key === to,
    });
  }
  return bars;
}

export type CalendarMode = "month" | "week";
const key = (date: Date) => date.toISOString().slice(0, 10);
export function calendarDays(cursor: string, mode: CalendarMode): string[] {
  const start = new Date(cursor + "T12:00:00Z");
  if (mode === "month") start.setUTCDate(1);
  const offset = (start.getUTCDay() + 6) % 7;
  const monthDays = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
  ).getUTCDate();
  start.setUTCDate(start.getUTCDate() - offset);
  const count = mode === "week" ? 7 : Math.ceil((offset + monthDays) / 7) * 7;
  return Array.from({ length: count }, (_, i) =>
    key(new Date(start.getTime() + i * 86400000)),
  );
}
export function shiftCalendar(
  cursor: string,
  mode: CalendarMode,
  amount: number,
): string {
  const date = new Date(cursor + "T12:00:00Z");
  if (mode === "month") {
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + amount);
  } else date.setUTCDate(date.getUTCDate() + amount * 7);
  return key(date);
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useWellness } from "@/state/wellness-state";
import type { FilterRange, HealthSnapshot } from "./types";
export type { FilterRange, HealthSnapshot, StepPoint } from "./types";
type Row = { date: string; steps: number; source: string; updatedAt: string };

/** Daily API data only. A daily total is never fabricated into hourly samples. */
export function useHealthData(range: FilterRange) {
  const { day, accountId, refresh: refreshDay } = useWellness();
  const [rows, setRows] = useState<{ account: string | null; data: Row[] }>({
    account: null,
    data: [],
  });
  const [tick, setTick] = useState(0);
  const date = day?.date;
  const changed = day?.metrics.map((m) => m.updatedAt).join(",");
  useEffect(() => {
    if (!date || !accountId) return;
    let active = true;
    const start = new Date(date + "T00:00:00Z");
    if (range === "month") start.setUTCDate(1);
    else start.setUTCDate(start.getUTCDate() - (range === "week" ? 6 : 0));
    void api<Row[]>(
      "/health/daily?from=" + start.toISOString().slice(0, 10) + "&to=" + date,
      { auth: true, accountId },
    )
      .then((data) => {
        if (active) setRows({ account: accountId, data });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [date, accountId, range, tick, changed]);
  const snapshot = useMemo<HealthSnapshot | null>(() => {
    if (!day || !accountId) return null;
    const data = new Map(
      (rows.account === accountId ? rows.data : []).map((row) => [
        row.date,
        row.steps,
      ]),
    );
    const todaySteps = day.metrics.find((m) => m.type === "steps")?.value;
    if (todaySteps !== undefined) data.set(day.date, todaySteps);
    const count =
      range === "week" ? 7 : range === "month" ? Number(day.date.slice(-2)) : 1;
    const points = Array.from({ length: count }, (_, index) => {
      const current = new Date(day.date + "T00:00:00Z");
      current.setUTCDate(current.getUTCDate() - (count - index - 1));
      const key = current.toISOString().slice(0, 10);
      return {
        label: key.slice(5),
        steps: data.get(key) ?? 0,
        current: key === day.date,
      };
    });
    const updated = day.metrics.map((m) => new Date(m.updatedAt).getTime());
    return {
      range,
      points,
      todaySteps: todaySteps ?? 0,
      isSample: false,
      updatedAt: new Date(
        updated.length ? Math.max(...updated) : day.date + "T00:00:00Z",
      ),
    };
  }, [day, accountId, range, rows]);
  const refresh = useCallback(() => {
    setTick((v) => v + 1);
    void refreshDay();
  }, [refreshDay]);
  return { snapshot, refresh };
}

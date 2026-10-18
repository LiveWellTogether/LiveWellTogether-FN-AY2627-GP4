import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useWellness } from "@/state/wellness-state";

export type Streak = {
  current: number;
  checkedInToday: boolean;
  awards: number[];
  nextAward: number | null;
};

/** Check-in streak from the API. Reloads when today's records change. */
export function useStreak(): Streak | null {
  const { day, accountId } = useWellness();
  const [streak, setStreak] = useState<{ account: string; data: Streak } | null>(null);
  const changed = day?.metrics.map((m) => m.updatedAt).join(",");
  useEffect(() => {
    if (!accountId) return;
    let active = true;
    void api<Streak>("/me/streak", { auth: true, accountId })
      .then((data) => {
        if (active) setStreak({ account: accountId, data });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [accountId, changed]);
  return streak && streak.account === accountId ? streak.data : null;
}

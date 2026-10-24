import {
  applyDraft,
  emptyDay,
  type Day,
  type DraftMetrics,
} from "./wellness-model";
import type { UnitPreferences } from "./units";

export type SavedWellness = {
  preferences: UnitPreferences;
  days: Record<string, Day>;
  queue: DraftMetrics[];
  preferencesPending: boolean;
};

/** Server baselines stay untouched until an upload is acknowledged and persisted. */
export function pendingDays(
  state: Pick<SavedWellness, "days" | "queue">,
  stepGoal: number,
) {
  const days = { ...state.days };
  const conflicts = new Set<string>();
  for (const draft of state.queue) {
    if (conflicts.has(draft.date)) continue;
    try {
      days[draft.date] = applyDraft(
        days[draft.date] ?? emptyDay(draft.date),
        draft,
        stepGoal,
      );
    } catch {
      conflicts.add(draft.date);
      // Show authoritative device data for this date, not a partial local overlay.
      days[draft.date] = state.days[draft.date] ?? emptyDay(draft.date);
    }
  }
  return { days, conflicts };
}

export function enqueueDraft(
  state: SavedWellness,
  draft: DraftMetrics,
  stepGoal: number,
): SavedWellness {
  const preview = pendingDays(state, stepGoal);
  applyDraft(preview.days[draft.date] ?? emptyDay(draft.date), draft, stepGoal);
  return {
    ...state,
    queue: [...state.queue, JSON.parse(JSON.stringify(draft)) as DraftMetrics],
  };
}

/** FIFO within a date. A device conflict blocks that date, not unrelated entries. */
export async function drainWellnessQueue(options: {
  read: () => SavedWellness;
  send: (draft: DraftMetrics) => Promise<Day>;
  commit: (next: SavedWellness) => Promise<void>;
  isConflict: (error: unknown) => boolean;
}) {
  const conflicts = new Set<string>();
  let index = 0;
  while (index < options.read().queue.length) {
    const state = options.read();
    const draft = state.queue[index];
    if (conflicts.has(draft.date)) {
      index++;
      continue;
    }
    let next: Day;
    try {
      next = await options.send(draft);
    } catch (error) {
      if (!options.isConflict(error)) throw error;
      conflicts.add(draft.date);
      index++;
      continue;
    }
    // If persistence fails, the original queue remains available for an idempotent retry.
    await options.commit({
      ...state,
      days: { ...state.days, [draft.date]: next },
      queue: state.queue.filter((_, position) => position !== index),
    });
  }
  return conflicts;
}

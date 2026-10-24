import { describe, expect, it } from "vitest";
import {
  applyDraft,
  emptyDay,
  type Day,
  type DraftMetrics,
} from "./wellness-model";
import { DEFAULT_UNITS } from "./units";
import {
  drainWellnessQueue,
  enqueueDraft,
  pendingDays,
  type SavedWellness,
} from "./wellness-queue";

const draft = (date: string, value = 500): DraftMetrics => ({
  date,
  source: "manual",
  metrics: [{ type: "waterMl", value }],
});
function harness() {
  let disk: SavedWellness = {
    preferences: DEFAULT_UNITS,
    preferencesPending: false,
    days: {},
    queue: [],
  };
  let state = structuredClone(disk);
  const server: Record<string, Day> = {};
  let connected = false;
  let failDisk = false;
  let loseResponse = false;
  let signedIn = true;
  const attempted: string[] = [];
  const conflicts = new Set<string>();
  return {
    get state() {
      return state;
    },
    server,
    attempted,
    conflicts,
    connect() {
      connected = true;
    },
    failPersistence() {
      failDisk = true;
    },
    loseNextResponse() {
      loseResponse = true;
    },
    signOut() {
      signedIn = false;
    },
    restart() {
      state = structuredClone(disk);
    },
    async enqueue(next: DraftMetrics) {
      const candidate = enqueueDraft(state, next, 8000);
      if (failDisk) {
        failDisk = false;
        throw new Error("Disk full");
      }
      disk = structuredClone(candidate);
      state = candidate;
    },
    async sync() {
      return drainWellnessQueue({
        read: () => state,
        isConflict: (error) => error === "409",
        send: async (next) => {
          if (!signedIn) throw new Error("401");
          attempted.push(next.date);
          if (!connected) throw new Error("Offline");
          if (conflicts.has(next.date)) throw "409";
          server[next.date] = applyDraft(
            server[next.date] ?? emptyDay(next.date),
            next,
            8000,
          );
          if (loseResponse) {
            loseResponse = false;
            throw new Error("Response lost");
          }
          return server[next.date];
        },
        commit: async (next) => {
          if (failDisk) {
            failDisk = false;
            throw new Error("Disk full");
          }
          disk = structuredClone(next);
          state = next;
        },
      });
    },
  };
}

describe("persistent offline queue replay", () => {
  it("replays five offline entries after restart/reconnection without duplicates", async () => {
    const h = harness();
    for (let day = 10; day < 15; day++)
      await h.enqueue(draft(`2026-10-${day}`));
    await expect(h.sync()).rejects.toThrow("Offline");
    h.restart();
    expect(h.state.queue).toHaveLength(5);
    expect(Object.keys(pendingDays(h.state, 8000).days)).toHaveLength(5);
    expect(h.state.days).toEqual({});
    h.connect();
    await h.sync();
    await h.sync();
    h.restart();
    expect(h.state.queue).toHaveLength(0);
    expect(Object.keys(h.server)).toHaveLength(5);
    expect(
      Object.values(h.server).every((day) => day.metrics.length === 1),
    ).toBe(true);
  });
  it("retries an accepted write with a lost acknowledgement idempotently", async () => {
    const h = harness();
    h.connect();
    await h.enqueue(draft("2026-10-10"));
    h.loseNextResponse();
    await expect(h.sync()).rejects.toThrow("Response lost");
    h.restart();
    await h.sync();
    expect(h.server["2026-10-10"].metrics).toHaveLength(1);
    expect(h.server["2026-10-10"].metrics[0].value).toBe(500);
    expect(h.state.queue).toHaveLength(0);
  });
  it("keeps acknowledged writes queued if saving their acknowledgement fails", async () => {
    const h = harness();
    h.connect();
    await h.enqueue(draft("2026-10-10"));
    h.failPersistence();
    await expect(h.sync()).rejects.toThrow("Disk full");
    h.restart();
    expect(h.state.queue).toHaveLength(1);
    await h.sync();
    expect(h.server["2026-10-10"].metrics).toHaveLength(1);
  });
  it("does not promise an offline save when local persistence fails", async () => {
    const h = harness();
    h.failPersistence();
    await expect(h.enqueue(draft("2026-10-10"))).rejects.toThrow("Disk full");
    h.restart();
    expect(h.state.queue).toHaveLength(0);
  });
  it("retains same-date FIFO edits but lets other dates pass a conflict", async () => {
    const h = harness();
    h.connect();
    h.conflicts.add("2026-10-10");
    await h.enqueue(draft("2026-10-10", 500));
    await h.enqueue(draft("2026-10-10", 1000));
    await h.enqueue(draft("2026-10-11", 750));
    expect(await h.sync()).toEqual(new Set(["2026-10-10"]));
    expect(h.attempted).toEqual(["2026-10-10", "2026-10-11"]);
    expect(h.state.queue).toHaveLength(2);
    h.conflicts.clear();
    await h.sync();
    expect(h.server["2026-10-10"].metrics[0].value).toBe(1000);
    expect(h.state.queue).toHaveLength(0);
  });
  it("stops replay on sign-out and retains all unsent records", async () => {
    const h = harness();
    h.connect();
    await h.enqueue(draft("2026-10-10"));
    h.signOut();
    await expect(h.sync()).rejects.toThrow("401");
    expect(h.server).toEqual({});
    h.restart();
    expect(h.state.queue).toHaveLength(1);
  });
  it("does not hide unrelated previews when one date becomes device-owned", async () => {
    const h = harness();
    await h.enqueue(draft("2026-10-10"));
    await h.enqueue(draft("2026-10-11"));
    const device = applyDraft(
      emptyDay("2026-10-10"),
      draft("2026-10-10", 1000),
      8000,
    );
    device.metrics[0].source = "device";
    const state = { ...h.state, days: { [device.date]: device } };
    const preview = pendingDays(state, 8000);
    expect(preview.conflicts.has(device.date)).toBe(true);
    expect(preview.days[device.date].metrics[0].value).toBe(1000);
    expect(preview.days["2026-10-11"].metrics[0].value).toBe(500);
    expect(state.queue).toHaveLength(2);
  });
  it("does not resurrect a cleared weight on re-open or replay", async () => {
    const h = harness();
    h.connect();
    await h.enqueue({
      date: "2026-10-10",
      source: "manual",
      metrics: [{ type: "weightKg", value: 55 }],
    });
    await h.enqueue({
      date: "2026-10-10",
      source: "manual",
      metrics: [],
      clearWeight: true,
    });
    h.restart();
    expect(pendingDays(h.state, 8000).days["2026-10-10"].metrics).toEqual([]);
    await h.sync();
    expect(h.server["2026-10-10"].metrics).toEqual([]);
  });
});

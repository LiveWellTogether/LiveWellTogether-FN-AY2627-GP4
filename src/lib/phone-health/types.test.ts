import { describe, expect, it } from "vitest";
import { localDay, sleepHoursByDay } from "./types";

describe("phone local days", () => {
  it("gives local midnight to midnight and the date key", () => {
    const now = new Date(2026, 9, 19, 15, 30);
    const today = localDay(0, now);
    expect(today.key).toBe("2026-10-19");
    expect(today.start).toEqual(new Date(2026, 9, 19));
    expect(today.end).toEqual(new Date(2026, 9, 20));
  });
  it("crosses month and year ends", () => {
    expect(localDay(19, new Date(2026, 9, 19)).key).toBe("2026-09-30");
    expect(localDay(1, new Date(2027, 0, 1)).key).toBe("2026-12-31");
  });
});

describe("sleep hours from the phone", () => {
  const now = new Date(2026, 10, 29, 12, 0);
  const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute);

  it("counts a night on the day the user woke up", () => {
    const nights = sleepHoursByDay([{ start: at(28, 23), end: at(29, 7) }], 7, now);
    expect(nights).toEqual([{ date: "2026-11-29", hours: 8 }]);
  });
  it("leaves out awake stages when the watch sends stages", () => {
    const session = {
      start: at(27, 23),
      end: at(28, 7),
      stages: [
        { start: at(27, 23), end: at(28, 3), stage: 4 }, // light
        { start: at(28, 3), end: at(28, 3, 30), stage: 1 }, // awake
        { start: at(28, 3, 30), end: at(28, 7), stage: 5 }, // deep
      ],
    };
    expect(sleepHoursByDay([session], 7, now)).toEqual([{ date: "2026-11-28", hours: 7.5 }]);
  });
  it("adds a nap to the night and ignores days outside the range", () => {
    const nights = sleepHoursByDay(
      [
        { start: at(28, 0), end: at(28, 6) },
        { start: at(28, 14), end: at(28, 15, 30) },
        { start: at(1, 0), end: at(1, 8) },
      ],
      7,
      now,
    );
    expect(nights).toEqual([{ date: "2026-11-28", hours: 7.5 }]);
  });
});

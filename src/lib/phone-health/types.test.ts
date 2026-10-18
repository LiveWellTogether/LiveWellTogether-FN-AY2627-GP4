import { describe, expect, it } from "vitest";
import { localDay } from "./types";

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

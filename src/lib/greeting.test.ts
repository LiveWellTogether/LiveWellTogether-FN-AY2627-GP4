import { expect, it } from "vitest";
import { greetingPeriod } from "./greeting";

it("switches at noon and 18:00 in the selected time zone", () => {
  expect(
    greetingPeriod(new Date("2026-10-16T03:59:00Z"), "Asia/Hong_Kong"),
  ).toBe("morning");
  expect(
    greetingPeriod(new Date("2026-10-16T04:00:00Z"), "Asia/Hong_Kong"),
  ).toBe("afternoon");
  expect(
    greetingPeriod(new Date("2026-10-16T10:00:00Z"), "Asia/Hong_Kong"),
  ).toBe("evening");
  expect(
    greetingPeriod(new Date("2026-10-16T16:00:00Z"), "Asia/Hong_Kong"),
  ).toBe("morning");
  expect(
    greetingPeriod(new Date("2026-10-16T16:00:00Z"), "Europe/London"),
  ).toBe("afternoon");
});

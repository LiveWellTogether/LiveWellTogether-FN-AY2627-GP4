import { describe, expect, it } from "vitest";
import { activityRingLayout } from "./readability";

describe("activity ring readability", () => {
  it("keeps four digits inside with clearance at default text size", () => {
    expect(activityRingLayout(360, 1, "8,000")).toEqual({
      stacked: false,
      numberOutside: false,
    });
  });
  it("moves long counts outside rather than shrinking them", () => {
    expect(activityRingLayout(360, 1, "100,000").numberOutside).toBe(true);
  });
  it.each([1.3, 1.5, 2, 3])("reflows enlarged text at scale %s", (scale) => {
    expect(activityRingLayout(280, scale, "8,000")).toEqual({
      stacked: true,
      numberOutside: true,
    });
  });
  it("stacks on narrow phones even without larger text", () => {
    expect(activityRingLayout(256, 1, "128").stacked).toBe(true);
  });
});

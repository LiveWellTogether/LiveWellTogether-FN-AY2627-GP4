import { expect, it } from "vitest";
import { aiEligibility } from "./ai-eligibility";

it("blocks under-18 dates or youth groups even if the other field says adult", () => {
  const now = new Date(2026, 9, 16);
  expect(
    aiEligibility({ birthDate: "2008-10-17", ageGroup: "25-34" }, now),
  ).toBe("under18");
  expect(
    aiEligibility({ birthDate: "2000-01-01", ageGroup: "16-17" }, now),
  ).toBe("under18");
  expect(
    aiEligibility({ birthDate: "2008-10-16", ageGroup: "18-24" }, now),
  ).toBe("adult");
});
it("handles missing and invalid age information without treating it as verified", () => {
  expect(aiEligibility({ ageGroup: "16-17" })).toBe("under18");
  expect(aiEligibility({ ageGroup: "18-24" })).toBe("adult");
  expect(aiEligibility({ ageGroup: "" })).toBe("unknown");
  expect(aiEligibility({ ageGroup: "25-34", birthDate: "invalid" })).toBe(
    "unknown",
  );
});

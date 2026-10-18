import { describe, expect, it } from "vitest";
import { costSymbol, filterRecipes, type RecipeSummary } from "./recipes";

const list: RecipeSummary[] = [
  { id: "1", name: "Dal fry", imageUrl: null, category: null, area: "Indian", cost: "low", diet: "vegetarian" },
  { id: "2", name: "Baked salmon", imageUrl: null, category: null, area: "British", cost: "high", diet: "seafood" },
  { id: "3", name: "Ratatouille", imageUrl: null, category: null, area: "French", cost: "medium", diet: "vegetarian" },
];

describe("recipe filters", () => {
  it("filters by cost and diet", () => {
    expect(filterRecipes(list, "all")).toHaveLength(3);
    expect(filterRecipes(list, "lowCost").map((r) => r.id)).toEqual(["1"]);
    expect(filterRecipes(list, "seafood").map((r) => r.id)).toEqual(["2"]);
    expect(filterRecipes(list, "vegetarian").map((r) => r.id)).toEqual(["1", "3"]);
  });
  it("searches name and cuisine", () => {
    expect(filterRecipes(list, "all", " SALMON ").map((r) => r.id)).toEqual(["2"]);
    expect(filterRecipes(list, "vegetarian", "french").map((r) => r.id)).toEqual(["3"]);
  });
  it("shows cost as symbols", () => {
    expect([costSymbol("low"), costSymbol("medium"), costSymbol("high")]).toEqual(["$", "$$", "$$$"]);
  });
});

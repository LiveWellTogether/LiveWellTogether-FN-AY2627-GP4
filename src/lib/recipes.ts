export type CostLevel = "low" | "medium" | "high";
export type Diet = "vegetarian" | "seafood";

export type RecipeSummary = {
  id: string;
  name: string;
  imageUrl: string | null;
  category: string | null;
  area: string | null;
  cost: CostLevel;
  diet: Diet;
};

export type Recipe = RecipeSummary & {
  ingredients: { name: string; measure: string }[];
  steps: string[];
  videoUrl: string | null;
  sourceUrl: string | null;
  credit: string;
};

export type RecipeFilter = "all" | "lowCost" | Diet;

export const RECIPE_FILTERS: RecipeFilter[] = ["all", "lowCost", "vegetarian", "seafood"];

export function filterRecipes(list: RecipeSummary[], filter: RecipeFilter, query = ""): RecipeSummary[] {
  const q = query.trim().toLowerCase();
  return list.filter(
    (r) =>
      (filter === "all" ||
        (filter === "lowCost" ? r.cost === "low" : r.diet === filter)) &&
      (!q || r.name.toLowerCase().includes(q) || (r.area ?? "").toLowerCase().includes(q)),
  );
}

/** "$", "$$" or "$$$": a rough guide, shown next to the words so it works in any country. */
export const costSymbol = (cost: CostLevel) =>
  cost === "low" ? "$" : cost === "medium" ? "$$" : "$$$";

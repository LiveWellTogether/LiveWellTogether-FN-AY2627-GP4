/**
 * MOCK DATA. Prices and nutrition are illustrative only and will be replaced by the API.
 * Names, ingredients and steps live in the language files under `recipes.<id>`.
 * `suitableFor` uses the same values as DIET_NEEDS (nut_allergy means "contains no nuts").
 */
export type CarbonRating = 'low' | 'medium' | 'high';

export type Recipe = {
  id: string;
  costPerPortion: number;
  minutes: number;
  suitableFor: string[];
  carbon: CarbonRating;
  vegPortions: number;
};

export const RECIPES: Recipe[] = [
  {
    id: 'porridge-banana',
    costPerPortion: 0.45,
    minutes: 10,
    suitableFor: ['vegetarian', 'halal', 'nut_allergy'],
    carbon: 'low',
    vegPortions: 1,
  },
  {
    id: 'veg-soup',
    costPerPortion: 0.7,
    minutes: 35,
    suitableFor: ['vegetarian', 'vegan', 'halal', 'gluten_free', 'dairy_free', 'nut_allergy'],
    carbon: 'low',
    vegPortions: 3,
  },
  {
    id: 'lentil-bolognese',
    costPerPortion: 0.85,
    minutes: 30,
    suitableFor: ['vegetarian', 'vegan', 'halal', 'dairy_free', 'nut_allergy'],
    carbon: 'low',
    vegPortions: 2,
  },
  {
    id: 'bean-chilli',
    costPerPortion: 0.95,
    minutes: 35,
    suitableFor: ['vegetarian', 'vegan', 'halal', 'gluten_free', 'dairy_free', 'nut_allergy'],
    carbon: 'low',
    vegPortions: 3,
  },
  {
    id: 'chickpea-curry',
    costPerPortion: 1.05,
    minutes: 30,
    suitableFor: ['vegetarian', 'vegan', 'halal', 'gluten_free', 'dairy_free', 'nut_allergy'],
    carbon: 'low',
    vegPortions: 2,
  },
  {
    id: 'egg-fried-rice',
    costPerPortion: 1.1,
    minutes: 20,
    suitableFor: ['vegetarian', 'halal', 'dairy_free', 'nut_allergy'],
    carbon: 'medium',
    vegPortions: 1,
  },
  {
    id: 'tuna-pasta-salad',
    costPerPortion: 1.3,
    minutes: 20,
    suitableFor: ['dairy_free', 'nut_allergy'],
    carbon: 'medium',
    vegPortions: 1,
  },
  {
    id: 'chicken-traybake',
    costPerPortion: 1.9,
    minutes: 45,
    suitableFor: ['gluten_free', 'dairy_free', 'nut_allergy'],
    carbon: 'medium',
    vegPortions: 2,
  },
];

/**
 * MOCK DATA. Will be replaced by the API.
 * Names, descriptions and steps live in the language files under `activities.<id>`.
 */
export type ActivityLevel = 'gentle' | 'medium' | 'active';

export type Activity = {
  id: string;
  level: ActivityLevel;
  minutes: number;
  chairBased: boolean;
};

export const ACTIVITIES: Activity[] = [
  { id: 'seated-march', level: 'gentle', minutes: 5, chairBased: true },
  { id: 'chair-stretch', level: 'gentle', minutes: 10, chairBased: true },
  { id: 'arm-circles', level: 'gentle', minutes: 5, chairBased: true },
  { id: 'gentle-walk', level: 'gentle', minutes: 15, chairBased: false },
  { id: 'brisk-walk', level: 'medium', minutes: 20, chairBased: false },
  { id: 'home-dance', level: 'medium', minutes: 15, chairBased: false },
  { id: 'bodyweight-circuit', level: 'active', minutes: 20, chairBased: false },
  { id: 'easy-jog', level: 'active', minutes: 25, chairBased: false },
];

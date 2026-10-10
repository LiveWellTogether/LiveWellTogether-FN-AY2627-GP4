import { isYouth, type Profile } from '@/types/profile';

export type DailyGoal = {
  id: 'food' | 'move' | 'water';
  /** Translation keys, resolved in the screen so the goal follows the chosen language. */
  titleKey: string;
  detailKey: string;
};

function goal(id: DailyGoal['id'], base: string): DailyGoal {
  return { id, titleKey: `${base}.title`, detailKey: `${base}.detail` };
}

/**
 * Rule-based daily goals (feature F2). Three small goals chosen from the user's profile.
 * Pure function so it is easy to unit test and later move to the API.
 */
export function generateDailyGoals(profile: Profile): DailyGoal[] {
  return [
    goal('food', profile.budget === 'tight' ? 'goals.food.budget' : 'goals.food.healthy'),
    goal('move', moveBase(profile)),
    goal('water', 'goals.water'),
  ];
}

function moveBase(profile: Profile): string {
  if (profile.exercise === 'seated') return 'goals.move.seated';
  if (profile.exercise === 'gentle') return 'goals.move.gentle';
  if (isYouth(profile.ageGroup)) return 'goals.move.youth';
  return 'goals.move.adult';
}

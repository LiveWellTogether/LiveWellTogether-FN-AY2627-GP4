import { useRouter } from 'expo-router';

import type { SessionOutcome } from '@/lib/auth';
import { pullProfile } from '@/lib/profile-sync';
import { useAppState } from '@/state/app-state';

/** What to do when Firebase sign-in worked: ask for the emailed code, or go in. */
export function useAfterSignIn() {
  const router = useRouter();
  const { updateProfile } = useAppState();

  return async function afterSignIn(outcome: SessionOutcome): Promise<void> {
    if (outcome.status === 'cancelled') return;
    if (outcome.status === 'twoFactor') {
      router.push({
        pathname: '/verify-2fa',
        params: {
          challengeId: outcome.challengeId,
          minutes: String(outcome.expiresInMinutes),
          ...(outcome.demoCode ? { demoCode: outcome.demoCode } : {}),
        },
      });
      return;
    }
    const remote = await pullProfile();
    if (remote) updateProfile(remote);
    // The tabs layout sends a user without a finished profile to the set-up steps.
    router.replace('/home');
  };
}

import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

import { firebaseAuth } from '@/lib/firebase';

// Web version. The phone version is google-sign-in.native.ts.

export const googleSignInSupported = true;

/** Signs in to Firebase with Google in a popup. Returns false when the user closes the popup. */
export async function signInToFirebaseWithGoogle(): Promise<boolean> {
  try {
    await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
    return true;
  } catch (e) {
    if ((e as { code?: string }).code === 'auth/popup-closed-by-user') return false;
    throw e;
  }
}

/** Nothing to do on the web: Firebase sign-out also ends the Google sign-in. */
export async function signOutOfGoogle(): Promise<void> {}

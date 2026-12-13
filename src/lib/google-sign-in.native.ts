import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';

import { firebaseAuth } from '@/lib/firebase';

// Phone version: the Google account picker of the phone, then Firebase sign-in with its ID token.
// Google only gives an ID token to an app whose package name and signing key (SHA-1) are
// registered in the Firebase project. The web client ID below tells Google which project it is.

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/** Hidden when the build has no web client ID, so a build without it shows no broken button. */
export const googleSignInSupported = Boolean(webClientId);

let configured = false;

function configure() {
  if (configured) return;
  GoogleSignin.configure({ webClientId });
  configured = true;
}

/** Signs in to Firebase with Google. Returns false when the user closes the account picker. */
export async function signInToFirebaseWithGoogle(): Promise<boolean> {
  configure();
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  // Forget the last choice first, so the phone shows its account picker
  // instead of silently reusing the previous Google account.
  await GoogleSignin.signOut().catch(() => undefined);
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) return false;
  const { idToken } = response.data;
  if (!idToken) throw new Error('Google returned no ID token');
  await signInWithCredential(firebaseAuth, GoogleAuthProvider.credential(idToken));
  return true;
}

/** Forgets the chosen Google account, so the next sign-in asks which account to use. */
export async function signOutOfGoogle(): Promise<void> {
  configure();
  await GoogleSignin.signOut();
}

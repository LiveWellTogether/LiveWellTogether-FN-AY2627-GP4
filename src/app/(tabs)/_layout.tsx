import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useAppState } from '@/state/app-state';

export default function TabsLayout() {
  const { profile, hydrated } = useAppState();
  // First sign-in: the two set-up steps come before the Dashboard.
  if (hydrated && !profile.setupDone) return <Redirect href="/profile-setup" />;
  return <AppTabs />;
}

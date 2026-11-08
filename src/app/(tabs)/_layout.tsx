import { Redirect } from 'expo-router';

import AppTabs from '@/components/app-tabs';
import { useAppState } from '@/state/app-state';
import { useAutoPhoneSync } from '@/lib/phone-sync';
import { useCheckInReminderSync } from '@/lib/use-reminder-sync';

export default function TabsLayout() {
  const { profile, hydrated } = useAppState();
  useAutoPhoneSync();
  useCheckInReminderSync();
  // First sign-in: the two set-up steps come before the Dashboard.
  if (hydrated && !profile.setupDone) return <Redirect href="/profile-setup" />;
  return <AppTabs />;
}

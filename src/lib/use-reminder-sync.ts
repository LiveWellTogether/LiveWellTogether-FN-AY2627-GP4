import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

import { syncReminders, type ReminderTexts } from '@/lib/reminders';
import { useStreak } from '@/lib/use-streak';
import { useAppState } from '@/state/app-state';
import type { ReminderKind } from '@/types/features';

const KINDS: ReminderKind[] = ['checkin', 'meal', 'water', 'move'];

/** Notification titles and bodies in the current app language. */
export function reminderTexts(t: ReturnType<typeof useTranslation>['t']): ReminderTexts {
  return Object.fromEntries(
    KINDS.map((kind) => [
      kind,
      { title: t(`reminders.notify.${kind}.title`), body: t(`reminders.notify.${kind}.body`) },
    ]),
  ) as ReminderTexts;
}

/**
 * Keeps the reminders of the signed-in account planned on this phone. They are planned again after
 * signing in (signing out clears them), when today's check-in arrives (so today's check-in reminder
 * is dropped) and when the language changes.
 */
export function useCheckInReminderSync() {
  const { t } = useTranslation();
  const { reminders } = useAppState();
  const streak = useStreak();
  const anyOn = reminders.some((reminder) => reminder.enabled);
  const checkInOn = reminders.some((reminder) => reminder.kind === 'checkin' && reminder.enabled);
  // The check-in reminder needs today's status first; the other reminders do not.
  const checkedInToday = streak?.checkedInToday;

  useEffect(() => {
    if (Platform.OS === 'web' || !anyOn || (checkInOn && checkedInToday === undefined)) return;
    void syncReminders(reminders, reminderTexts(t), checkedInToday ?? false);
  }, [reminders, t, anyOn, checkInOn, checkedInToday]);
}

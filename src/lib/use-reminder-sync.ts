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
 * Keeps the smart check-in reminder up to date. When today's check-in arrives (or the language
 * changes), the reminders are planned again, so today's check-in reminder is dropped and the user is
 * not reminded about something they have already done.
 */
export function useCheckInReminderSync() {
  const { t } = useTranslation();
  const { reminders } = useAppState();
  const streak = useStreak();
  const checkInOn = reminders.some((reminder) => reminder.kind === 'checkin' && reminder.enabled);
  const checkedInToday = streak?.checkedInToday;

  useEffect(() => {
    if (Platform.OS === 'web' || !checkInOn || checkedInToday === undefined) return;
    void syncReminders(reminders, reminderTexts(t), checkedInToday);
  }, [reminders, t, checkInOn, checkedInToday]);
}

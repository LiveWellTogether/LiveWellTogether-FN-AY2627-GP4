import { Platform } from 'react-native';

import type { Reminder } from '@/types/features';

export type ReminderSyncResult = 'ok' | 'denied' | 'unsupported' | 'error';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value.trim());
}

export type ReminderTexts = Record<Reminder['kind'], { title: string; body: string }>;

/** How many days ahead the smart check-in reminder is planned, so it still works if the app stays closed. */
export const CHECKIN_DAYS_AHEAD = 7;

/**
 * When the smart check-in reminder should fire: at `time` on each of the next days, but not today
 * when the user has already checked in, and never at a time that has already passed.
 */
export function checkInReminderDates(
  time: string,
  now: Date,
  checkedInToday: boolean,
  days = CHECKIN_DAYS_AHEAD,
): Date[] {
  if (!isValidTime(time)) return [];
  const [hour, minute] = time.split(':').map(Number);
  const dates: Date[] = [];
  for (let offset = 0; offset < days; offset++) {
    if (offset === 0 && checkedInToday) continue;
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute);
    if (at > now) dates.push(at);
  }
  return dates;
}

/**
 * Removes every planned reminder from this phone. Called whenever the session ends (sign out, account
 * deletion, expired session), so the next person on the phone never gets the previous account's
 * reminders. After signing in again, the reminders of that account are planned again.
 */
export async function clearReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // Nothing was planned, or notifications are unavailable: nothing to clear.
  }
}

/**
 * Schedules one daily local notification for each enabled reminder (feature F9), and the smart
 * check-in reminder for the next days, skipping today once the user has checked in.
 * Local notifications run on the phone, so no server or push token is needed.
 * Reminders are not available on the web version.
 */
export async function syncReminders(
  reminders: Reminder[],
  texts: ReminderTexts,
  checkedInToday = false,
  now = new Date(),
): Promise<ReminderSyncResult> {
  if (Platform.OS === 'web') return 'unsupported';

  try {
    // Loaded only on the phone. On the web, expo-notifications runs start-up code that is not
    // supported there and made pop-up windows freeze, so it must not be imported at the top.
    const Notifications = await import('expo-notifications');

    const enabled = reminders.filter((reminder) => reminder.enabled && isValidTime(reminder.time));

    // Ask politely, and only when the user has actually turned a reminder on (story US8D).
    if (enabled.length > 0) {
      const current = await Notifications.getPermissionsAsync();
      const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
      if (!granted) {
        await Notifications.cancelAllScheduledNotificationsAsync();
        return 'denied';
      }
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    await Notifications.cancelAllScheduledNotificationsAsync();

    for (const reminder of enabled) {
      if (reminder.kind === 'checkin') {
        for (const date of checkInReminderDates(reminder.time, now, checkedInToday)) {
          await Notifications.scheduleNotificationAsync({
            content: texts.checkin,
            trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'reminders' },
          });
        }
        continue;
      }
      const [hour, minute] = reminder.time.split(':').map(Number);
      await Notifications.scheduleNotificationAsync({
        content: texts[reminder.kind],
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
          channelId: 'reminders',
        },
      });
    }
    return 'ok';
  } catch {
    return 'error';
  }
}

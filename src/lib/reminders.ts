import { Platform } from 'react-native';

import type { Reminder } from '@/types/features';

export type ReminderSyncResult = 'ok' | 'denied' | 'unsupported' | 'error';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTime(value: string): boolean {
  return TIME_PATTERN.test(value.trim());
}

export type ReminderTexts = Record<Reminder['kind'], { title: string; body: string }>;

/**
 * Schedules one daily local notification for each enabled reminder (feature F9).
 * Local notifications run on the phone, so no server or push token is needed.
 * Reminders are not available on the web version.
 */
export async function syncReminders(
  reminders: Reminder[],
  texts: ReminderTexts,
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

import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_REMINDERS, withDefaultReminders } from '@/types/features';
import { CHECKIN_DAYS_AHEAD, checkInReminderDates, clearReminders } from './reminders';

// vi.mock is hoisted above the imports, so reminders.ts never loads the real react-native.
vi.mock('react-native', () => ({ Platform: { OS: 'android' } }));
const cancelAll = vi.fn(async () => undefined);
vi.mock('expo-notifications', () => ({ cancelAllScheduledNotificationsAsync: cancelAll }));

const at = (d: Date) => `${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

describe('smart check-in reminder', () => {
  const morning = new Date(2026, 10, 9, 9, 0); // 9 Nov, 09:00

  it('fires today and on the following days when there is no check-in yet', () => {
    const dates = checkInReminderDates('20:00', morning, false);
    expect(dates).toHaveLength(CHECKIN_DAYS_AHEAD);
    expect(dates.slice(0, 2).map(at)).toEqual(['9 20:00', '10 20:00']);
  });

  it('skips today once the user has checked in', () => {
    const dates = checkInReminderDates('20:00', morning, true);
    expect(dates.map(at)[0]).toBe('10 20:00');
    expect(dates).toHaveLength(CHECKIN_DAYS_AHEAD - 1);
  });

  it('never plans a time that has already passed today', () => {
    const evening = new Date(2026, 10, 9, 21, 0);
    expect(checkInReminderDates('20:00', evening, false).map(at)[0]).toBe('10 20:00');
  });

  it('plans nothing for an invalid time', () => {
    expect(checkInReminderDates('8pm', morning, false)).toEqual([]);
  });
});

describe('signing out', () => {
  it('removes every planned reminder, so the next account on the phone does not get them', async () => {
    await clearReminders();
    expect(cancelAll).toHaveBeenCalledTimes(1);
  });
});

describe('saved reminders', () => {
  it('adds the check-in reminder for people who saved reminders before it existed', () => {
    const saved = [{ kind: 'water' as const, enabled: true, time: '10:00' }];
    const merged = withDefaultReminders(saved);
    expect(merged.map((r) => r.kind)).toEqual(DEFAULT_REMINDERS.map((r) => r.kind));
    expect(merged.find((r) => r.kind === 'water')).toEqual(saved[0]);
    expect(merged.find((r) => r.kind === 'checkin')?.enabled).toBe(false);
  });
});

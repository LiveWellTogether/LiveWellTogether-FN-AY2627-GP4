/** `checkin` is the smart reminder: it only fires on days with no check-in yet. */
export type ReminderKind = 'checkin' | 'meal' | 'water' | 'move';

export type Reminder = {
  kind: ReminderKind;
  enabled: boolean;
  /** 24 hour time as HH:MM. */
  time: string;
};

export const DEFAULT_REMINDERS: Reminder[] = [
  { kind: 'checkin', enabled: false, time: '20:00' },
  { kind: 'meal', enabled: false, time: '12:30' },
  { kind: 'water', enabled: false, time: '15:00' },
  { kind: 'move', enabled: false, time: '18:00' },
];

/** Saved reminders plus any kind added since they were saved, in the default order. */
export function withDefaultReminders(saved: Reminder[] | undefined): Reminder[] {
  return DEFAULT_REMINDERS.map(
    (fallback) => saved?.find((reminder) => reminder.kind === fallback.kind) ?? fallback,
  );
}

export type FamilyMember = {
  id: string;
  name: string;
  points: number;
  isMe?: boolean;
};

export type FamilyMessage = {
  id: string;
  presetId: string;
  date: string;
};

export type FamilyGroup = {
  name: string;
  /** Invite code, 6 characters. */
  code: string;
  members: FamilyMember[];
  /** Group points the family is working towards this week. */
  challengeTarget: number;
};

export type FamilyState = {
  group: FamilyGroup | null;
  /** Opt-in: points are hidden from the group until the user turns this on (risk R13). */
  sharePoints: boolean;
  messages: FamilyMessage[];
};

export const DEFAULT_FAMILY: FamilyState = {
  group: null,
  sharePoints: false,
  messages: [],
};

/** Only these messages can be sent. There is no free text, so nobody can be bullied (risk R12). */
export const PRESET_MESSAGE_IDS = ['great_job', 'keep_going', 'cheers', 'lets_walk', 'proud'] as const;
export type PresetMessageId = (typeof PRESET_MESSAGE_IDS)[number];

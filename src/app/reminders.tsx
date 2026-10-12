import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { SwitchRow } from '@/components/switch-row';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { isValidTime, syncReminders, type ReminderSyncResult } from '@/lib/reminders';
import { useAppState } from '@/state/app-state';
import type { Reminder, ReminderKind } from '@/types/features';

type Edits = Partial<Record<ReminderKind, Partial<Pick<Reminder, 'enabled' | 'time'>>>>;

export default function RemindersScreen() {
  const { t } = useTranslation();
  const { reminders, setReminders } = useAppState();
  const [edits, setEdits] = useState<Edits>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<ReminderSyncResult | null>(null);

  const current = reminders.map((reminder) => ({ ...reminder, ...edits[reminder.kind] }));
  const hasInvalidTime = current.some((reminder) => reminder.enabled && !isValidTime(reminder.time));

  function edit(kind: ReminderKind, patch: Partial<Pick<Reminder, 'enabled' | 'time'>>) {
    setEdits((existing) => ({ ...existing, [kind]: { ...existing[kind], ...patch } }));
    setResult(null);
  }

  async function handleSave() {
    setSubmitted(true);
    if (hasInvalidTime) return;
    setReminders(current);
    setEdits({});
    const texts = {
      meal: { title: t('reminders.notify.meal.title'), body: t('reminders.notify.meal.body') },
      water: { title: t('reminders.notify.water.title'), body: t('reminders.notify.water.body') },
      move: { title: t('reminders.notify.move.title'), body: t('reminders.notify.move.body') },
    };
    setResult(await syncReminders(current, texts));
  }

  const message =
    result === 'ok'
      ? t('reminders.saved')
      : result === 'denied'
        ? t('reminders.denied')
        : result === 'unsupported'
          ? t('reminders.unsupported')
          : result === 'error'
            ? t('reminders.error')
            : null;

  return (
    <Screen title={t('reminders.title')} subtitle={t('reminders.subtitle')} hasTabBar={false}>
      {current.map((reminder) => (
        <Card key={reminder.kind}>
          <SwitchRow
            label={t(`reminders.kind.${reminder.kind}`)}
            value={reminder.enabled}
            onValueChange={(enabled) => edit(reminder.kind, { enabled })}
          />
          {reminder.enabled ? (
            <View style={styles.time}>
              <TextField
                label={t('reminders.time')}
                value={reminder.time}
                onChangeText={(time) => edit(reminder.kind, { time })}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
                error={submitted && !isValidTime(reminder.time) ? t('reminders.timeError') : undefined}
              />
            </View>
          ) : null}
        </Card>
      ))}

      <Button label={t('reminders.save')} onPress={() => void handleSave()} />
      {message ? (
        <ThemedText
          center
          themeColor={result === 'ok' ? 'accent' : 'textSecondary'}
          accessibilityLiveRegion="polite">
          {message}
        </ThemedText>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  time: {
    paddingTop: Spacing.two,
  },
});

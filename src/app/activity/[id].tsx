import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/badge';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { ACTIVITIES } from '@/data/activities';
import { useCountdown } from '@/hooks/use-countdown';
import { formatClock } from '@/lib/format';
import { useAppState } from '@/state/app-state';

export default function ActivityScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addActivity } = useAppState();
  const activity = ACTIVITIES.find((item) => item.id === id);
  const timer = useCountdown((activity?.minutes ?? 0) * 60);

  if (!activity) {
    return (
      <Screen title={t('activity.notFound')} hasTabBar={false}>
        <Button label={t('activity.backToMove')} onPress={() => router.replace('/move')} />
      </Screen>
    );
  }

  const steps = t(`activities.${activity.id}.steps`, { returnObjects: true }) as unknown as string[];

  function handleLog() {
    if (!activity) return;
    addActivity({ activityId: activity.id, minutes: activity.minutes });
    router.replace('/home');
  }

  return (
    <Screen
      title={t(`activities.${activity.id}.name`)}
      subtitle={t(`activities.${activity.id}.description`)}
      hasTabBar={false}>
      {activity.chairBased ? <Badge label={t('move.chairBadge')} tone="accent" /> : null}

      <Card>
        <ThemedText type="title" center accessibilityLiveRegion="polite">
          {formatClock(timer.remaining)}
        </ThemedText>
        {timer.finished ? (
          <ThemedText type="smallBold" center>
            {t('activity.wellDone')}
          </ThemedText>
        ) : null}
        <View style={styles.timerButtons}>
          <View style={styles.timerButton}>
            <Button
              label={timer.running ? t('activity.pause') : t('activity.start')}
              onPress={timer.running ? timer.pause : timer.start}
              disabled={timer.finished}
            />
          </View>
          <View style={styles.timerButton}>
            <Button label={t('activity.reset')} variant="secondary" onPress={timer.reset} />
          </View>
        </View>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('activity.howTo')}</ThemedText>
        {steps.map((step, index) => (
          <ThemedText key={step}>{`${index + 1}. ${step}`}</ThemedText>
        ))}
      </Card>

      <Button
        label={t('activity.logDone')}
        variant={timer.finished ? 'primary' : 'secondary'}
        onPress={handleLog}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerButtons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  timerButton: {
    flex: 1,
  },
});

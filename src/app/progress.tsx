import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Badge } from '@/components/badge';
import { BarChart } from '@/components/bar-chart';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { generateDailyGoals } from '@/lib/goals';
import { todayKey } from '@/lib/format';
import {
  BADGE_IDS,
  currentStreak,
  earnedBadges,
  goalsDoneOn,
  lastDays,
  longestStreak,
  planetFriendlyMeals,
  weekdayOf,
  weeklyPoints,
} from '@/lib/progress';
import { useAppState } from '@/state/app-state';

const WATER_GOAL = 6;
const VEG_GOAL = 5; // NHS "5 A Day"

export default function ProgressScreen() {
  const { t } = useTranslation();
  const { history, mealLog, profile } = useAppState();

  const today = todayKey();
  const weekdayNames = t('days.short', { returnObjects: true }) as unknown as string[];
  const goalCount = generateDailyGoals(profile).length;

  const bars = lastDays(7).map((key) => ({
    label: weekdayNames[weekdayOf(key)],
    value: goalsDoneOn(history, key),
    emphasis: key === today,
  }));

  const streak = currentStreak(history);
  const badges = earnedBadges(history);
  const vegToday = mealLog.reduce((total, entry) => total + entry.vegPortions, 0);
  const waterToday = mealLog.filter((entry) => entry.kind === 'water').length;

  return (
    <Screen title={t('progress.title')} subtitle={t('progress.subtitle')} hasTabBar={false}>
      <Card>
        <ThemedText type="smallBold">{t('progress.streakTitle')}</ThemedText>
        <ThemedText type="title" center>
          {t('progress.streakDays', { n: streak })}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" center>
          {streak === 0
            ? t('progress.streakEmpty')
            : t('progress.bestStreak', { n: longestStreak(history) })}
        </ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('progress.weekTitle')}</ThemedText>
        <BarChart data={bars} max={goalCount} accessibilityLabel={t('progress.chartLabel')} />
        <ThemedText type="small" themeColor="textSecondary" center>
          {t('progress.chartLabel')}
        </ThemedText>
        <ThemedText center>{t('progress.points', { n: weeklyPoints(history) })}</ThemedText>
        <ThemedText center>{t('progress.planet', { n: planetFriendlyMeals(history) })}</ThemedText>
      </Card>

      <Card>
        <ThemedText type="smallBold">{t('progress.dietTitle')}</ThemedText>
        <ThemedText>{t('progress.veg', { n: vegToday, goal: VEG_GOAL })}</ThemedText>
        <ProgressBar value={vegToday} max={VEG_GOAL} label={t('progress.veg', { n: vegToday, goal: VEG_GOAL })} />
        <ThemedText>{t('progress.water', { n: waterToday, goal: WATER_GOAL })}</ThemedText>
        <ProgressBar value={waterToday} max={WATER_GOAL} label={t('progress.water', { n: waterToday, goal: WATER_GOAL })} />
      </Card>

      <ThemedText type="smallBold" center>
        {t('progress.badgesTitle')}
      </ThemedText>
      {BADGE_IDS.map((id) => {
        const earned = badges.has(id);
        return (
          <Card key={id}>
            <View style={styles.badgeRow}>
              <View style={styles.badgeText}>
                <ThemedText type="smallBold">{t(`badges.${id}.name`)}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t(`badges.${id}.hint`)}
                </ThemedText>
              </View>
              <Badge
                label={earned ? `✓ ${t('progress.earned')}` : t('progress.locked')}
                tone={earned ? 'accent' : 'neutral'}
              />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  badgeText: {
    flex: 1,
  },
});

import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { generateDailyGoals, type DailyGoal } from '@/lib/goals';
import { currentStreak } from '@/lib/progress';
import { useAppState } from '@/state/app-state';

type GoalRowProps = {
  goal: DailyGoal;
  done: boolean;
  onToggle: () => void;
};

function GoalRow({ goal, done, onToggle }: GoalRowProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const title = t(goal.titleKey);
  const detail = t(goal.detailKey);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={`${title}. ${detail}`}
      onPress={onToggle}
      style={({ pressed }) => pressed && styles.pressed}>
      <Card>
        <View style={styles.goalRow}>
          <View
            style={[
              styles.checkBox,
              { borderColor: theme.accent, backgroundColor: done ? theme.accent : 'transparent' },
            ]}>
            {done ? <ThemedText themeColor="onAccent">{'✓'}</ThemedText> : null}
          </View>
          <View style={styles.goalText}>
            <ThemedText type="smallBold" style={done && styles.doneText}>
              {title}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {detail}
            </ThemedText>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { profile, settings, completedGoalIds, toggleGoal, mealLog, activityLog, history } = useAppState();

  const goals = useMemo(() => generateDailyGoals(profile), [profile]);
  const streak = currentStreak(history);
  const doneCount = goals.filter((goal) => completedGoalIds.includes(goal.id)).length;
  const activeMinutes = activityLog.reduce((total, entry) => total + entry.minutes, 0);
  const allDone = doneCount === goals.length;

  return (
    <Screen
      title={t('home.title')}
      subtitle={t('home.progress', { done: doneCount, total: goals.length })}>
      <ProgressBar value={doneCount} max={goals.length} label={t('home.progressLabel')} />

      {goals.map((goal) => (
        <GoalRow
          key={goal.id}
          goal={goal}
          done={completedGoalIds.includes(goal.id)}
          onToggle={() => toggleGoal(goal.id)}
        />
      ))}

      {allDone ? (
        <Card>
          <ThemedText type="smallBold" center>
            {t('home.wellDone')}
          </ThemedText>
        </Card>
      ) : null}

      <ThemedText type="small" themeColor="textSecondary" center>
        {t('home.logged', { meals: mealLog.length, minutes: activeMinutes })}
      </ThemedText>
      {streak > 0 ? (
        <ThemedText type="smallBold" themeColor="accent" center>
          {t('home.streak', { n: streak })}
        </ThemedText>
      ) : null}

      <Button label={t('home.logMeal')} onPress={() => router.push('/meal-log')} />
      <Button
        label={t('home.viewProgress')}
        variant="secondary"
        onPress={() => router.push('/progress')}
      />
      {/* Simple mode keeps the two big buttons; the tab bar still reaches everything else. */}
      {settings.simpleMode ? null : (
        <>
          <Button
            label={t('home.findRecipe')}
            variant="secondary"
            onPress={() => router.push('/meals')}
          />
          <Button
            label={t('home.startMoving')}
            variant="secondary"
            onPress={() => router.push('/move')}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  goalText: {
    flex: 1,
    gap: Spacing.half,
  },
  checkBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    textDecorationLine: 'line-through',
  },
  pressed: {
    opacity: 0.8,
  },
});

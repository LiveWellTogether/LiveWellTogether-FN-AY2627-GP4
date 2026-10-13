import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityChart } from '@/components/activity-chart';
import { DashText } from '@/components/dash-text';
import { ProfileBlock } from '@/components/profile-block';
import { Rings } from '@/components/ring';
import { SegmentedControl } from '@/components/segmented-control';
import { dashboardColors } from '@/constants/dashboard-theme';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useUiScale } from '@/hooks/use-ui-scale';
import {
  activeKcal,
  ageFromBirthDate,
  bmrPerDay,
  bmrSoFar,
  distanceKm,
  kcalGoalForSteps,
} from '@/lib/body';
import { useHealthData, type FilterRange } from '@/lib/health';
import { pushProfile } from '@/lib/profile-sync';
import { useAppState } from '@/state/app-state';
import { DEFAULT_STEP_GOAL } from '@/types/profile';

function formatInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Dashboard: today's steps and kcal as rings, a Day / Week / Month chart, and the body profile.
 * Steps come from the phone health data (sample data on the web). kcal, distance and BMI are
 * calculated from the profile, so editing height, weight, birth date or sex updates everything at once.
 */
export default function DashboardScreen() {
  const { t, i18n } = useTranslation();
  const { profile, settings, updateProfile } = useAppState();
  const { textScale } = useUiScale();
  const colors = dashboardColors(settings);
  const [range, setRange] = useState<FilterRange>('day');
  const { snapshot, refresh } = useHealthData(range);

  const heightCm = profile.heightCm ?? 0;
  const weightKg = profile.weightKg ?? 0;
  const hasBody = heightCm > 0 && weightKg > 0;
  const age = ageFromBirthDate(profile.birthDate);
  const stepGoal = profile.stepGoal ?? DEFAULT_STEP_GOAL;

  const stats = useMemo(() => {
    const steps = snapshot?.todaySteps ?? 0;
    const kcal = hasBody ? activeKcal(steps, heightCm, weightKg, profile.sex) : 0;
    const kcalGoal = hasBody ? kcalGoalForSteps(stepGoal, heightCm, weightKg, profile.sex) : 0;
    const km = heightCm > 0 ? distanceKm(steps, heightCm, profile.sex) : 0;
    const resting =
      hasBody && age !== undefined ? bmrSoFar(bmrPerDay(weightKg, heightCm, age, profile.sex)) : 0;
    return { steps, kcal, kcalGoal, km, total: hasBody && age !== undefined ? resting + kcal : 0 };
  }, [snapshot, hasBody, heightCm, weightKg, profile.sex, stepGoal, age]);

  const points = snapshot?.points ?? [];
  const stepBars = points.map((p) => ({ label: p.label, value: p.steps, current: p.current }));
  const kcalBars = points.map((p) => ({
    label: p.label,
    value: hasBody ? activeKcal(p.steps, heightCm, weightKg, profile.sex) : 0,
    current: p.current,
  }));
  const totalSteps = points.reduce((sum, p) => sum + p.steps, 0);
  const days = range === 'day' ? 1 : points.length || 1;
  const bestSteps = Math.max(0, ...points.map((p) => p.steps));
  const labelEvery = range === 'day' ? 6 : range === 'week' ? 1 : 5;

  const locale = i18n.language === 'zh-Hant' ? 'zh-HK' : 'en-GB';
  const dateText = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const updatedText = snapshot
    ? snapshot.updatedAt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
    : '';

  const filterOptions = [
    { value: 'day' as const, label: t('dashboard.filter.day') },
    { value: 'week' as const, label: t('dashboard.filter.week') },
    { value: 'month' as const, label: t('dashboard.filter.month') },
  ];

  const cardStyle = [styles.card, { backgroundColor: colors.card, borderColor: colors.border }];
  const topPadding = Platform.select({ web: Spacing.six * textScale, default: Spacing.three }) ?? Spacing.three;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: topPadding, paddingBottom: BottomTabInset + Spacing.five }]}>
          <View style={styles.header}>
            <View>
              <DashText size={13} color={colors.textSecondary} accessibilityRole="text">
                {dateText}
              </DashText>
              <DashText size={32} weight="800" color={colors.text} accessibilityRole="header">
                {t('dashboard.title')}
              </DashText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('dashboard.refresh')}
              onPress={refresh}
              style={[styles.refresh, { borderColor: colors.border }]}>
              <DashText size={12} weight="600" color={colors.textSecondary}>
                {t('dashboard.refresh')}
              </DashText>
            </Pressable>
          </View>

          {/* Rings: active kcal (outer) and steps (inner) */}
          <View style={cardStyle}>
            <DashText size={17} weight="700" color={colors.text}>
              {t('dashboard.move')}
            </DashText>
            <View style={styles.ringsRow}>
              <Rings
                size={150}
                strokeWidth={16}
                accessibilityLabel={`${t('dashboard.move')}: ${formatInt(stats.kcal)} ${t('dashboard.kcalUnit')}, ${t('dashboard.steps')}: ${formatInt(stats.steps)}`}
                rings={[
                  { progress: stats.kcalGoal > 0 ? stats.kcal / stats.kcalGoal : 0, color: colors.kcal, track: colors.track(colors.kcal) },
                  { progress: stepGoal > 0 ? stats.steps / stepGoal : 0, color: colors.steps, track: colors.track(colors.steps) },
                ]}
              />
              <View style={styles.ringsText}>
                <Metric
                  label={t('dashboard.move')}
                  value={`${formatInt(stats.kcal)}${stats.kcalGoal > 0 ? `/${formatInt(stats.kcalGoal)}` : ''}`}
                  unit={t('dashboard.kcalUnit')}
                  color={colors.kcal}
                  labelColor={colors.textSecondary}
                />
                <Metric
                  label={t('dashboard.steps')}
                  value={`${formatInt(stats.steps)}/${formatInt(stepGoal)}`}
                  color={colors.steps}
                  labelColor={colors.textSecondary}
                />
                <Metric
                  label={t('dashboard.distance')}
                  value={stats.km.toFixed(2)}
                  unit={t('dashboard.km')}
                  color={colors.distance}
                  labelColor={colors.textSecondary}
                />
              </View>
            </View>
            {hasBody ? (
              <>
                {stats.total > 0 ? (
                  <DashText size={13} color={colors.textSecondary}>
                    {t('dashboard.totalBurned')}: <DashText size={13} weight="700" color={colors.text}>{formatInt(stats.total)} {t('dashboard.kcalUnit')}</DashText>
                  </DashText>
                ) : null}
                <DashText size={11} color={colors.textSecondary}>
                  {t('dashboard.estimated')}
                </DashText>
              </>
            ) : (
              <DashText size={13} color={colors.textSecondary}>
                {t('dashboard.missingBody')}
              </DashText>
            )}
          </View>

          <SegmentedControl
            options={filterOptions}
            value={range}
            onChange={setRange}
            accessibilityLabel={t('dashboard.filterLabel')}
            colors={{ card: colors.card, border: colors.border, text: colors.text, textSecondary: colors.textSecondary, selected: colors.border }}
          />

          {/* Steps */}
          <View style={cardStyle}>
            <View style={styles.cardTop}>
              <DashText size={17} weight="700" color={colors.steps}>
                {t('dashboard.stepsChart')}
              </DashText>
              <DashText size={13} weight="700" color={colors.text}>
                {formatInt(totalSteps)}
              </DashText>
            </View>
            <ActivityChart
              bars={stepBars}
              color={colors.steps}
              track={colors.track(colors.steps)}
              labelColor={colors.textSecondary}
              labelEvery={labelEvery}
              accessibilityLabel={`${t('dashboard.stepsChart')}: ${formatInt(totalSteps)}`}
            />
            {range !== 'day' ? (
              <View style={styles.statsRow}>
                <Stat label={t('dashboard.average')} value={formatInt(totalSteps / days)} color={colors} />
                <Stat label={t('dashboard.best')} value={formatInt(bestSteps)} color={colors} />
              </View>
            ) : null}
          </View>

          {/* Active kcal */}
          <View style={cardStyle}>
            <View style={styles.cardTop}>
              <DashText size={17} weight="700" color={colors.kcal}>
                {t('dashboard.kcalChart')}
              </DashText>
              <DashText size={13} weight="700" color={colors.text}>
                {formatInt(kcalBars.reduce((sum, bar) => sum + bar.value, 0))} {t('dashboard.kcalUnit')}
              </DashText>
            </View>
            <ActivityChart
              bars={kcalBars}
              color={colors.kcal}
              track={colors.track(colors.kcal)}
              labelColor={colors.textSecondary}
              labelEvery={labelEvery}
              accessibilityLabel={`${t('dashboard.kcalChart')}`}
            />
            {snapshot?.isSample ? (
              <DashText size={11} color={colors.textSecondary}>
                {t('dashboard.sampleNote')}
              </DashText>
            ) : null}
            {updatedText ? (
              <DashText size={11} color={colors.textSecondary}>
                {t('dashboard.updated', { time: updatedText })}
              </DashText>
            ) : null}
          </View>

          <ProfileBlock
            profile={profile}
            colors={colors}
            onUpdate={(patch) => {
              updateProfile(patch);
              void pushProfile(patch);
            }}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Metric({
  label,
  value,
  unit,
  color,
  labelColor,
}: {
  label: string;
  value: string;
  unit?: string;
  color: string;
  labelColor: string;
}) {
  return (
    <View>
      <DashText size={12} color={labelColor}>
        {label}
      </DashText>
      <DashText size={22} weight="800" color={color}>
        {value}
        {unit ? <DashText size={13} weight="600" color={color}> {unit}</DashText> : null}
      </DashText>
    </View>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: { textSecondary: string; text: string } }) {
  return (
    <View>
      <DashText size={12} color={color.textSecondary}>
        {label}
      </DashText>
      <DashText size={16} weight="700" color={color.text}>
        {value}
      </DashText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
  },
  content: {
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  refresh: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  ringsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
  },
  ringsText: {
    flex: 1,
    gap: Spacing.two,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.five,
  },
});

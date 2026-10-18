import { MetricInfoTitle } from "@/components/metric-info-title";
import { BmiCard } from "@/components/bmi-card";
import Svg, { Line } from "react-native-svg";
import { StepsCard } from "@/components/steps-card";
import { CaloriesCard } from "@/components/calories-card";
import { Image } from "expo-image";
import { BottomSheet } from "@/components/bottom-sheet";
import { aiEligibility } from "@/lib/ai-eligibility";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { HomeGreeting } from "@/components/home-greeting";

import { ActivityChart } from "@/components/activity-chart";
import { DashText } from "@/components/dash-text";
import { SegmentedControl } from "@/components/segmented-control";
import { WellnessIcon } from "@/components/wellness-icon";
import { dashboardColors } from "@/constants/dashboard-theme";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useUiScale } from "@/hooks/use-ui-scale";
import {
  activeKcal,
  ageFromBirthDate,
  bmrPerDay,
  bmrSoFar,
  distanceKm,
  kcalGoalForSteps,
} from "@/lib/body";
import { useHealthData, type FilterRange } from "@/lib/health";
import { useAppState } from "@/state/app-state";
import { DEFAULT_STEP_GOAL } from "@/types/profile";
import { BRAND_NAME } from "@/constants/brand";
import { useRouter } from "expo-router";
import { Button } from "@/components/button";
import { ThemedText } from "@/components/themed-text";
import { LiveWellScore } from "@/components/livewell-score";
import { PendingWellness } from "@/components/pending-wellness";
import { useWellness } from "@/state/wellness-state";
import { dateInZone, distanceFromKm, formatTime } from "@/lib/units";

function formatInt(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Dashboard: today's steps and kcal as rings, a Day / Week / Month chart, and the body profile.
 * Steps come from the phone health data (sample data on the web). kcal, distance and BMI are
 * calculated from the profile, so editing height, weight, birth date or sex updates everything at once.
 */
export default function DashboardScreen() {
  const router = useRouter();
  const wellness = useWellness();
  const [aiOpen, setAiOpen] = useState(false);

  const { t, i18n } = useTranslation();
  const { profile, settings } = useAppState();
  const { textScale } = useUiScale();
  const { width } = useWindowDimensions();
  const wide = width >= 640 && textScale === 1;
  const colors = dashboardColors(settings);
  const [range, setRange] = useState<FilterRange>("week");
  const { snapshot, refresh } = useHealthData(range);

  const heightCm = profile.heightCm ?? 0;
  const weightKg = profile.weightKg ?? 0;
  const hasBody = heightCm > 0 && weightKg > 0;
  const age = ageFromBirthDate(profile.birthDate);
  const stepGoal = profile.stepGoal ?? DEFAULT_STEP_GOAL;

  const stats = useMemo(() => {
    const steps = snapshot?.todaySteps ?? 0;
    const kcal = hasBody
      ? activeKcal(steps, heightCm, weightKg, profile.sex)
      : 0;
    const kcalGoal = hasBody
      ? kcalGoalForSteps(stepGoal, heightCm, weightKg, profile.sex)
      : 0;
    const km = heightCm > 0 ? distanceKm(steps, heightCm, profile.sex) : 0;
    const resting =
      hasBody && age !== undefined
        ? bmrSoFar(bmrPerDay(weightKg, heightCm, age, profile.sex))
        : 0;
    return {
      steps,
      kcal,
      kcalGoal,
      km,
      total: hasBody && age !== undefined ? resting + kcal : 0,
    };
  }, [snapshot, hasBody, heightCm, weightKg, profile.sex, stepGoal, age]);

  const points = snapshot?.points ?? [];
  const stepBars = points.map((p) => ({
    label: p.label,
    value: p.steps,
    current: p.current,
  }));
  const kcalBars = points.map((p) => ({
    label: p.label,
    value: hasBody ? activeKcal(p.steps, heightCm, weightKg, profile.sex) : 0,
    current: p.current,
  }));
  const totalSteps = points.reduce((sum, p) => sum + p.steps, 0);
  const days = range === "day" ? 1 : points.length || 1;
  const bestSteps = Math.max(0, ...points.map((p) => p.steps));
  const labelEvery = 1;

  const locale = i18n.language === "zh-Hant" ? "zh-HK" : "en-GB";
  const dateText = new Date().toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: wellness.preferences.timeZone,
  });
  const updatedText =
    snapshot && wellness.day?.metrics.length
      ? formatTime(snapshot.updatedAt, wellness.preferences, locale)
      : "";

  const filterOptions = [
    { value: "week" as const, label: t("dashboard.filter.week") },
    { value: "month" as const, label: t("dashboard.filter.month") },
  ];

  const cardStyle = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: Math.max(BottomTabInset, 100) + Spacing.five },
          ]}
        >
          <View style={styles.header}>
            <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
              <View style={[styles.brandRow, { marginBottom: 0 }]}>
                <WellnessIcon name="leaf" color={colors.steps} size={18} />
                <DashText size={14} weight="800" color={colors.steps}>
                  {BRAND_NAME}
                </DashText>
              </View>
              <HomeGreeting />
              <DashText size={11} color={colors.textSecondary}>
                {dateText}
              </DashText>
            </View>
            <View style={{ flexDirection: "row", gap: 6 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("dashboard.settings")}
                onPress={() => router.push("/settings")}
                style={[
                  styles.iconButton,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <WellnessIcon
                  name="settings"
                  color={colors.textSecondary}
                  size={20}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("dashboard.profile")}
                onPress={() => router.push("/me")}
                style={[
                  styles.iconButton,
                  { backgroundColor: colors.soft, borderColor: colors.border },
                ]}
              >
                {profile.avatarDataUrl ? (
                  <Image
                    source={{ uri: profile.avatarDataUrl }}
                    contentFit="cover"
                    accessibilityLabel={t("avatar.photo")}
                    style={{ width: 38, height: 38, borderRadius: 19 }}
                  />
                ) : (
                  <WellnessIcon name="person" color={colors.steps} size={22} />
                )}
              </Pressable>
            </View>
          </View>
          <View style={styles.cardTop}>
            <DashText
              size={21}
              weight="800"
              color={colors.text}
              accessibilityRole="header"
            >
              {t("dashboard.todayProgress")}
            </DashText>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                flexShrink: 1,
              }}
            >
              {updatedText ? (
                <DashText
                  size={10}
                  color={colors.textSecondary}
                  style={{ flexShrink: 1 }}
                >
                  {t("dashboard.updated", { time: updatedText })}
                </DashText>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("dashboard.refresh")}
                onPress={() => {
                  refresh();
                  void wellness.refresh();
                }}
                style={{
                  minHeight: 44,
                  minWidth: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <WellnessIcon name="refresh" color={colors.steps} size={20} />
              </Pressable>
            </View>
          </View>
          {wellness.day ? (
            <LiveWellScore
              day={wellness.day}
              pending={wellness.pending > 0}
              onAiPress={() => setAiOpen(true)}
              aiOpen={aiOpen}
            />
          ) : null}
          {aiOpen ? (
            <BottomSheet
              title={t("aiPreview.title")}
              onClose={() => setAiOpen(false)}
            >
              <ThemedText>
                {t("aiPreview." + aiEligibility(profile))}
              </ThemedText>
              {aiEligibility(profile) === "unknown" ? (
                <Button
                  label={t("headers.editProfile")}
                  onPress={() => {
                    setAiOpen(false);
                    router.push("/profile-edit");
                  }}
                />
              ) : null}
            </BottomSheet>
          ) : null}
          <PendingWellness />
          {wellness.error && wellness.error !== "auth" ? (
            <ThemedText themeColor="danger">
              {t(
                wellness.error === "conflict"
                  ? "wellness.conflict"
                  : "wellness.offline",
              )}
            </ThemedText>
          ) : null}
          <View style={styles.metricsRow}>
            <StepsCard value={stats.steps} goal={stepGoal} colors={colors} />
            <CaloriesCard
              value={hasBody ? stats.kcal : null}
              goal={stats.kcalGoal}
              colors={colors}
            />
          </View>
          <View style={styles.metricsRow}>
            <View style={{ flex: 1, minWidth: 140, gap: 10 }}>
              {[
                {
                  key: "distance",
                  title: t("dashboard.distance"),
                  value:
                    heightCm > 0
                      ? distanceFromKm(
                          stats.km,
                          wellness.preferences.distanceUnit,
                        ).toFixed(2)
                      : "—",
                  unit: t("wellness.unit." + wellness.preferences.distanceUnit),
                  icon: "distance" as const,
                  color: settings.themeMode === "dark" ? "#FF7785" : "#D34655",
                },
                {
                  key: "water",
                  title: t("dashboard.waterIntake"),
                  value: wellness.day?.metrics.some(
                    (metric) => metric.type === "waterMl",
                  )
                    ? formatInt(
                        wellness.day.metrics.find(
                          (metric) => metric.type === "waterMl",
                        )!.value,
                      )
                    : "—",
                  unit: "ml",
                  icon: "water" as const,
                  color: settings.themeMode === "dark" ? "#55CBFF" : "#2585CC",
                },
              ].map((item) => (
                <View
                  key={item.key}
                  style={[
                    cardStyle,
                    { borderRadius: 22, padding: 14, gap: 6, minHeight: 78 },
                  ]}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 6,
                    }}
                  >
                    <MetricInfoTitle
                      title={item.title}
                      metric={item.key === "distance" ? "distance" : "water"}
                      colors={colors}
                    />
                    <WellnessIcon
                      name={item.icon}
                      color={item.color}
                      size={20}
                    />
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "baseline",
                      gap: 5,
                      flexWrap: "wrap",
                    }}
                  >
                    <DashText size={23} weight="800" color={colors.text}>
                      {item.value}
                    </DashText>
                    <DashText size={10} color={colors.textSecondary}>
                      {item.unit}
                    </DashText>
                  </View>
                </View>
              ))}
            </View>
            <View style={{ flex: 1, minWidth: 140, gap: 10 }}>
              <View
                style={[
                  cardStyle,
                  {
                    borderRadius: 22,
                    padding: 14,
                    gap: 6,
                    minHeight: 78,
                  },
                ]}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                  }}
                >
                  <MetricInfoTitle
                    title={t("dashboard.heartRate")}
                    metric="heartRate"
                    colors={colors}
                  />
                  <WellnessIcon name="heart" color={colors.steps} size={20} />
                </View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "baseline",
                      gap: 5,
                    }}
                  >
                    <DashText size={23} weight="800" color={colors.text}>
                      72
                    </DashText>
                    <DashText size={10} color={colors.textSecondary}>
                      bpm
                    </DashText>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Svg
                      width="100%"
                      height={30}
                      viewBox="0 0 90 30"
                      aria-hidden
                    >
                      <Line
                        x1={0}
                        y1={20}
                        x2={90}
                        y2={20}
                        stroke={colors.track(colors.steps)}
                        strokeWidth={2}
                        strokeDasharray="4 4"
                      />
                    </Svg>
                  </View>
                </View>
              </View>
              <View
                style={[
                  cardStyle,
                  { borderRadius: 22, padding: 14, gap: 6, minHeight: 78 },
                ]}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 6,
                  }}
                >
                  <MetricInfoTitle
                    title={t("wellness.metric.sleepHours")}
                    metric="sleep"
                    colors={colors}
                  />
                  <WellnessIcon
                    name="moon"
                    color={
                      settings.themeMode === "dark" ? "#FFE16A" : "#A87900"
                    }
                    size={20}
                  />
                </View>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 5,
                    flexWrap: "wrap",
                  }}
                >
                  <DashText size={23} weight="800" color={colors.text}>
                    {wellness.day?.metrics
                      .find((metric) => metric.type === "sleepHours")
                      ?.value.toLocaleString(locale) ?? "—"}
                  </DashText>
                  <DashText size={10} color={colors.textSecondary}>
                    {t("calendarUi.hours")}
                  </DashText>
                </View>
              </View>
            </View>
          </View>
          <View style={[styles.note, { backgroundColor: colors.soft }]}>
            {hasBody ? (
              <>
                {stats.total > 0 ? (
                  <DashText size={13} color={colors.textSecondary}>
                    {t("dashboard.totalBurned")}:{" "}
                    <DashText size={13} weight="700" color={colors.text}>
                      {formatInt(stats.total)} {t("dashboard.kcalUnit")}
                    </DashText>
                  </DashText>
                ) : null}
                <DashText size={11} color={colors.textSecondary}>
                  {t("dashboard.estimated")}
                </DashText>
              </>
            ) : (
              <DashText size={13} color={colors.textSecondary}>
                {t("dashboard.missingBody")}
              </DashText>
            )}
          </View>

          <BmiCard
            heightCm={profile.heightCm}
            profileWeight={profile.weightKg}
            todayWeight={
              wellness.day?.date === dateInZone(wellness.preferences.timeZone)
                ? wellness.day.metrics.find(
                    (metric) => metric.type === "weightKg",
                  )?.value
                : undefined
            }
            age={age}
            weightUnit={wellness.preferences.weightUnit}
            colors={colors}
          />
          <View style={styles.sectionHeading}>
            <DashText
              size={22}
              weight="800"
              color={colors.text}
              accessibilityRole="header"
            >
              {t("dashboard.activityOverview")}
            </DashText>
            <DashText size={12} color={colors.textSecondary}>
              {t("dashboard.overviewSubtitle")}
            </DashText>
          </View>
          <View style={styles.dataNote}>
            {!wellness.day?.metrics.some(
              (m) => m.type === "steps" || m.type === "activeMinutes",
            ) ? (
              <DashText size={12} color={colors.textSecondary}>
                {t("wellness.noData")}
              </DashText>
            ) : null}
            {snapshot?.isSample ? (
              <DashText size={11} color={colors.textSecondary}>
                {t("dashboard.sampleNote")}
              </DashText>
            ) : null}
          </View>
          <SegmentedControl
            options={filterOptions}
            value={range}
            onChange={setRange}
            accessibilityLabel={t("dashboard.filterLabel")}
            colors={{
              card: colors.soft,
              border: colors.border,
              text: colors.text,
              textSecondary: colors.textSecondary,
              selected: colors.card,
            }}
          />

          <View style={[styles.charts, wide && styles.chartsWide]}>
            {/* Steps */}
            <View style={[...cardStyle, styles.chartCard]}>
              <View style={styles.cardTop}>
                <DashText size={17} weight="700" color={colors.steps}>
                  {t("dashboard.stepsChart")}
                </DashText>
                <DashText size={20} weight="800" color={colors.text}>
                  {formatInt(totalSteps)}
                </DashText>
              </View>
              <ScrollView
                horizontal
                style={{
                  height: 96 + 64 * textScale,
                  flexGrow: 0,
                  flexShrink: 0,
                }}
                showsHorizontalScrollIndicator={range === "month"}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
              >
                <View
                  style={
                    range === "month"
                      ? { width: Math.max(280, stepBars.length * 32) }
                      : { flex: 1, minWidth: 0 }
                  }
                >
                  <ActivityChart
                    compact
                    bars={
                      range === "month"
                        ? stepBars.map((bar) => ({
                            ...bar,
                            label: bar.label.slice(-2),
                          }))
                        : stepBars
                    }
                    color={colors.steps}
                    track={colors.track(colors.steps)}
                    labelColor={colors.textSecondary}
                    labelEvery={labelEvery}
                    accessibilityLabel={`${t("dashboard.stepsChart")}: ${formatInt(totalSteps)}`}
                  />
                </View>
              </ScrollView>
              {range !== "day" ? (
                <View style={styles.statsRow}>
                  <Stat
                    label={t("dashboard.average")}
                    value={formatInt(totalSteps / days)}
                    color={colors}
                  />
                  <Stat
                    label={t("dashboard.best")}
                    value={formatInt(bestSteps)}
                    color={colors}
                  />
                </View>
              ) : null}
            </View>

            {/* Active kcal */}
            <View style={[...cardStyle, styles.chartCard]}>
              <View style={styles.cardTop}>
                <DashText size={17} weight="700" color={colors.kcal}>
                  {t("dashboard.kcalChart")}
                </DashText>
                <DashText size={20} weight="800" color={colors.text}>
                  {formatInt(kcalBars.reduce((sum, bar) => sum + bar.value, 0))}{" "}
                  {t("dashboard.kcalUnit")}
                </DashText>
              </View>
              <ScrollView
                horizontal
                style={{
                  height: 96 + 64 * textScale,
                  flexGrow: 0,
                  flexShrink: 0,
                }}
                showsHorizontalScrollIndicator={range === "month"}
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
              >
                <View
                  style={
                    range === "month"
                      ? { width: Math.max(280, kcalBars.length * 32) }
                      : { flex: 1, minWidth: 0 }
                  }
                >
                  <ActivityChart
                    compact
                    bars={
                      range === "month"
                        ? kcalBars.map((bar) => ({
                            ...bar,
                            label: bar.label.slice(-2),
                          }))
                        : kcalBars
                    }
                    color={colors.kcal}
                    track={colors.track(colors.kcal)}
                    labelColor={colors.textSecondary}
                    labelEvery={labelEvery}
                    accessibilityLabel={`${t("dashboard.kcalChart")}`}
                  />
                </View>
              </ScrollView>
              <View style={styles.statsRow}>
                <Stat
                  label={t("dashboard.average")}
                  value={
                    formatInt(
                      kcalBars.reduce((sum, bar) => sum + bar.value, 0) / days,
                    ) +
                    " " +
                    t("dashboard.kcalUnit")
                  }
                  color={colors}
                />
                <Stat
                  label={t("dashboard.best")}
                  value={
                    formatInt(
                      Math.max(0, ...kcalBars.map((bar) => bar.value)),
                    ) +
                    " " +
                    t("dashboard.kcalUnit")
                  }
                  color={colors}
                />
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: { textSecondary: string; text: string };
}) {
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
    flexDirection: "row",
    justifyContent: "center",
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingTop: 28,
    gap: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 12,
  },
  profileButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  refresh: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 22,
    gap: Spacing.two,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  ringsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  ringsText: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  statsRow: {
    flexDirection: "row",
    gap: Spacing.five,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  activityHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: -10,
    marginRight: -8,
  },
  aiButton: {
    minWidth: 64,
    minHeight: 44,
    paddingHorizontal: 8,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  hero: { borderRadius: 24, padding: 18, overflow: "hidden" },
  heroOrb: {
    position: "absolute",
    width: 340,
    height: 340,
    borderRadius: 170,
    borderWidth: 1,
    right: -160,
    top: -150,
    opacity: 0.18,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  heroStack: { flexDirection: "column", gap: 18 },
  heroTextStack: { alignItems: "center" },
  ringWrap: { width: 200, height: 200 },
  ringCentre: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  goalDot: { width: 7, height: 7, borderRadius: 4 },
  metricsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricTile: {
    flexGrow: 1,
    flexBasis: "29%",
    minWidth: 95,
    padding: 16,
    borderRadius: 22,
    gap: 6,
  },
  note: { padding: 16, borderRadius: 18, gap: 5 },
  sectionHeading: { gap: 4, marginTop: 6 },
  charts: { gap: 16 },
  chartsWide: { flexDirection: "row" },
  chartCard: { flex: 1, minWidth: 0 },
  dataNote: { gap: 4, paddingHorizontal: 4 },
});

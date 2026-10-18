import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "@/components/screen";
import { DashText } from "@/components/dash-text";
import { ActivityChart } from "@/components/activity-chart";
import { Rings } from "@/components/ring";

import { WeeklyStreak } from "@/components/weekly-streak";
import { WellnessIcon } from "@/components/wellness-icon";
import { Button } from "@/components/button";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";
import { dashboardColors } from "@/constants/dashboard-theme";
import { api } from "@/lib/api";
import { activeKcal } from "@/lib/body";
import { dateInZone } from "@/lib/units";
import {
  progressPeriod,
  summariseProgress,
  progressBars,
  type ProgressDay,
  type ProgressRange,
} from "@/lib/activity-progress";
import { DEFAULT_STEP_GOAL } from "@/types/profile";

export default function ProgressScreen() {
  const { t } = useTranslation();
  const { profile, settings } = useAppState();
  const wellness = useWellness();
  const colors = dashboardColors(settings);
  const [range, setRange] = useState<ProgressRange>("week");
  const [previous, setPrevious] = useState(false);
  const [result, setResult] = useState<{
    account: string;
    rows: ProgressDay[];
    error: boolean;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const today = dateInZone(wellness.preferences.timeZone);
  useEffect(() => {
    if (!wellness.accountId) return;
    let active = true;
    const account = wellness.accountId;
    api<ProgressDay[]>("/health/progress?to=" + today, {
      auth: true,
      accountId: account,
    })
      .then((rows) => {
        if (active) setResult({ account, rows, error: false });
      })
      .catch(() => {
        if (active) setResult({ account, rows: [], error: true });
      });
    return () => {
      active = false;
    };
  }, [wellness.accountId, wellness.day, today, retry]);
  const ready = result?.account === wellness.accountId && !result?.error;
  const rows = ready ? [...result.rows] : [];
  // Today's pending preview must take precedence over the server copy.
  if (wellness.day && ready) {
    const index = rows.findIndex((row) => row.date === today);
    const current = {
      date: today,
      steps:
        wellness.day.metrics.find((m) => m.type === "steps")?.value ?? null,
      activeMinutes:
        wellness.day.metrics.find((m) => m.type === "activeMinutes")?.value ??
        null,
    };
    if (index >= 0) rows[index] = current;
    else if (current.steps !== null || current.activeMinutes !== null)
      rows.push(current);
  }
  const period = progressPeriod(today, range, previous);
  const summary = summariseProgress(rows, period.from, period.to);
  const bars = progressBars(rows, period.from, period.to, range);
  const count =
    range === "all"
      ? new Set(rows.map((row) => row.date)).size
      : Math.round(
          (Date.parse(period.to) - Date.parse(period.from)) / 86400000,
        ) + 1;
  const goal = (profile.stepGoal ?? DEFAULT_STEP_GOAL) * Math.max(1, count);
  const hasBody = !!profile.heightCm && !!profile.weightKg;
  const kcal =
    summary.steps !== null && hasBody
      ? activeKcal(
          summary.steps,
          profile.heightCm!,
          profile.weightKg!,
          profile.sex,
        )
      : null;
  const kcalGoal = hasBody
    ? activeKcal(goal, profile.heightCm!, profile.weightKg!, profile.sex)
    : 0;
  const number = (value: number | null) =>
    ready && value !== null ? Math.round(value).toLocaleString() : "—";
  const duration =
    summary.minutes === null || !ready
      ? "—"
      : `${Math.floor(summary.minutes / 60)}h ${Math.round(summary.minutes % 60)}m`;
  const title = t(
    "activityProgress.period." +
      (range === "all" ? "all" : previous ? "previous" + range : range),
  );
  const card = [
    styles.card,
    { backgroundColor: colors.card, borderColor: colors.border },
  ];
  return (
    <Screen title={t("activityProgress.title")}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("activityProgress.rangeLabel")}
        style={{
          flexDirection: "row",
          backgroundColor: colors.soft,
          borderRadius: 24,
          padding: 4,
          gap: 2,
        }}
      >
        {(["all", "day", "week", "month"] as const).map((value) => (
          <Pressable
            key={value}
            accessibilityRole="radio"
            accessibilityState={{ checked: range === value }}
            onPress={() => {
              setRange(value);
              setPrevious(false);
            }}
            style={{
              flex: 1,
              minHeight: 44,
              minWidth: 0,
              paddingHorizontal: 2,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: range === value ? colors.card : "transparent",
            }}
          >
            <DashText
              size={11}
              weight="700"
              color={range === value ? colors.text : colors.textSecondary}
            >
              {t("activityProgress.range." + value)}
            </DashText>
          </Pressable>
        ))}
      </View>
      <DashText
        size={22}
        weight="800"
        color={colors.text}
        accessibilityRole="header"
      >
        {title}
      </DashText>
      {result?.error ? (
        <Button
          label={t("wellness.retrySync")}
          variant="secondary"
          onPress={() => setRetry((value) => value + 1)}
        />
      ) : null}
      {!ready ? (
        <DashText size={13} color={colors.textSecondary}>
          {t(result?.error ? "wellness.offline" : "activityProgress.loading")}
        </DashText>
      ) : null}
      <View style={styles.row}>
        {[
          {
            label: "workouts",
            value: "—",
            icon: "flame" as const,
            color: colors.steps,
          },
          {
            label: "activeDays",
            value: number(summary.activeDays),
            icon: "home" as const,
            color: colors.kcal,
          },
          {
            label: "timeSpent",
            value: duration,
            icon: "refresh" as const,
            color: colors.distance,
          },
        ].map((item) => (
          <View key={item.label} style={[...card, styles.summary]}>
            <WellnessIcon name={item.icon} color={item.color} size={23} />
            <DashText size={17} weight="800" color={colors.text}>
              {item.value}
            </DashText>
            <DashText size={11} color={colors.textSecondary}>
              {t("activityProgress." + item.label)}
            </DashText>
          </View>
        ))}
      </View>

      <DashText
        size={22}
        weight="800"
        color={colors.text}
        accessibilityRole="header"
      >
        {t("dashboard.activityOverview")}
      </DashText>
      <View style={card}>
        <View style={styles.cardHeading}>
          <DashText size={14} weight="700" color={colors.text}>
            {t("dashboard.steps")}
          </DashText>
          {range !== "all" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("activityProgress.switchPeriod")}
              onPress={() => setPrevious((value) => !value)}
              style={{ minHeight: 44, justifyContent: "center" }}
            >
              <DashText size={12} color={colors.steps}>
                {title} ▾
              </DashText>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.overview}>
          <View style={{ minWidth: 90, gap: 8 }}>
            <DashText size={24} weight="800" color={colors.text}>
              {number(summary.steps)}
            </DashText>
            <DashText size={11} color={colors.textSecondary}>
              {t("activityProgress.totalSteps")}
            </DashText>
            <DashText size={18} weight="700" color={colors.text}>
              {duration}
            </DashText>
            <DashText size={11} color={colors.textSecondary}>
              {t("activityProgress.totalTime")}
            </DashText>
          </View>
          <ScrollView
            key={range + period.from}
            horizontal
            style={{ flex: 1 }}
            contentContainerStyle={{flexGrow: 1}}
            showsHorizontalScrollIndicator={false}
          >
            <View style={range === "day" || range === "week" ? {flex: 1, minWidth: 0} : { width: Math.max(160, bars.length * 29) }}>
              <ActivityChart
                compact={range === "day" || range === "week"}
                bars={range === "day" || range === "week" ? bars.map(bar => ({...bar, label:bar.label.slice(-2)})) : bars}
                color={colors.steps}
                track={colors.track(colors.steps)}
                labelColor={colors.textSecondary}
                height={85}
                labelEvery={range === "month" ? 5 : 1}
                accessibilityLabel={
                  t("activityProgress.chartLabel") +
                  ": " +
                  number(summary.steps)
                }
              />
            </View>
          </ScrollView>
        </View>
      </View>
      <View style={styles.row}>
        {[
          {
            label: "totalSteps",
            value: summary.steps,
            goal,
            color: colors.distance,
            icon: "steps" as const,
          },
          {
            label: "totalCalories",
            value: kcal,
            goal: kcalGoal,
            color: colors.kcal,
            icon: "flame" as const,
          },
        ].map((item) => (
          <View key={item.label} style={[...card, styles.total]}>
            <View style={styles.cardHeading}>
              <DashText size={12} weight="600" color={colors.text}>
                {t("activityProgress." + item.label)}
              </DashText>
              <WellnessIcon name={item.icon} color={item.color} size={18} />
            </View>
            <DashText size={23} weight="800" color={colors.text}>
              {number(item.value)}
            </DashText>
            <View style={styles.cardHeading}>
              <DashText size={10} color={colors.textSecondary}>
                {t(
                  item.label === "totalSteps"
                    ? "dashboard.steps"
                    : "dashboard.kcalUnit",
                )}
              </DashText>
              <View>
                <Rings
                  size={54}
                  strokeWidth={5}
                  rings={[
                    {
                      progress:
                        ready && item.value !== null && item.goal > 0
                          ? item.value / item.goal
                          : 0,
                      color: item.color,
                      track: colors.track(item.color),
                    },
                  ]}
                  accessibilityLabel={
                    t("activityProgress.goal") +
                    ": " +
                    (item.goal > 0
                      ? Math.round(item.goal).toLocaleString()
                      : "—")
                  }
                />
                <View pointerEvents="none" style={styles.ringLabel}>
                  <DashText size={9} weight="700" color={colors.text}>
                    {item.goal >= 1000
                      ? Math.round(item.goal / 1000) + "k"
                      : item.goal > 0
                        ? Math.round(item.goal)
                        : "—"}
                  </DashText>
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
      <DashText size={11} color={colors.textSecondary}>
        {t("activityProgress.estimateNote")}
      </DashText>
      <WeeklyStreak />
      <DashText size={12} color={colors.textSecondary}>
        {t("activityProgress.workoutNote")}
      </DashText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  card: { borderRadius: 22, padding: 16, borderWidth: 1, gap: 12 },
  summary: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 12,
    gap: 8,
  },
  total: { flex: 1, minWidth: 0 },
  overview: { flexDirection: "row", gap: 12, alignItems: "center" },
  cardHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  ringLabel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});

import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { Screen } from "@/components/screen";
import { DashText } from "@/components/dash-text";
import { Button } from "@/components/button";
import { QuickCheckIn } from "@/components/quick-check-in";
import { useTheme } from "@/hooks/use-theme";
import { useAppState } from "@/state/app-state";
import { useWellness } from "@/state/wellness-state";
import { api } from "@/lib/api";
import { dateInZone, distanceFromKm, formatTime, weightFromKg } from "@/lib/units";
import { activeKcal, ageFromBirthDate, bmrPerDay, bmrSoFar } from "@/lib/body";
import type { Day, Metric, MetricType } from "@/lib/wellness-model";

// Daily log order: movement first, then body, sleep, food and feelings.
const ORDER: MetricType[] = [
  "steps",
  "distanceM",
  "kcalBurned",
  "activeMinutes",
  "restingHeartRate",
  "sleepHours",
  "waterMl",
  "breakfast",
  "lunch",
  "dinner",
  "mood",
  "energy",
  "weightKg",
];

export default function CalendarScreen() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { history, profile } = useAppState();
  const wellness = useWellness();
  const { cacheDay } = wellness;
  const today = dateInZone(wellness.preferences.timeZone);
  const [rangeOffset, setRangeOffset] = useState(0);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [selected, setSelected] = useState(today);
  const [revision, setRevision] = useState(0);
  const [markers, setMarkers] = useState<{
    key: string;
    dates: string[];
    error: boolean;
  } | null>(null);
  const [detail, setDetail] = useState<{
    key: string;
    day: Day | null;
    error: boolean;
  } | null>(null);
  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(today + "T12:00:00Z");
    date.setUTCDate(date.getUTCDate() + rangeOffset * 14 - 13 + index);
    return date.toISOString().slice(0, 10);
  });
  const from = days[0],
    to = days[days.length - 1];
  const markerKey = [wellness.accountId, from, to, revision].join(":");
  const detailKey = [wellness.accountId, selected, revision].join(":");
  const locale = i18n.language === "zh-Hant" ? "zh-HK" : "en-GB";
  const dateLabel = (value: string, options: Intl.DateTimeFormatOptions) =>
    new Date(value + "T12:00:00Z").toLocaleDateString(locale, {
      ...options,
      timeZone: "UTC",
    });
  useEffect(() => {
    if (!wellness.accountId) return;
    let active = true;
    void api<{ dates: string[] }>(`/health/calendar?from=${from}&to=${to}`, {
      auth: true,
      accountId: wellness.accountId,
    })
      .then((data) => {
        if (active)
          setMarkers({ key: markerKey, dates: data.dates, error: false });
      })
      .catch(() => {
        if (active) setMarkers({ key: markerKey, dates: [], error: true });
      });
    return () => {
      active = false;
    };
  }, [wellness.accountId, from, to, markerKey, wellness.day]);
  useEffect(() => {
    if (!wellness.accountId || selected === today) return;
    let active = true;
    void api<Day>("/health/day?date=" + selected, {
      auth: true,
      accountId: wellness.accountId,
    })
      .then((day) => {
        if (active) {
          setDetail({ key: detailKey, day, error: false });
          void cacheDay(day, wellness.accountId!).catch(() => undefined);
        }
      })
      .catch(() => {
        if (active) setDetail({ key: detailKey, day: null, error: true });
      });
    return () => {
      active = false;
    };
  }, [wellness.accountId, selected, today, detailKey, cacheDay]);
  const day =
    selected === today
      ? wellness.day
      : (wellness.daysByDate[selected] ??
        (detail?.key === detailKey ? detail.day : null));
  const failed =
    selected === today
      ? !!wellness.error
      : detail?.key === detailKey && detail.error;
  const marked = new Set(markers?.key === markerKey ? markers.dates : []);
  for (const entry of [...history.meals, ...history.activities])
    marked.add(entry.date);
  for (const [date, goals] of Object.entries(history.completedByDate))
    if (goals.length) marked.add(date);
  if (wellness.day?.metrics.length) marked.add(today);
  for (const [date, cached] of Object.entries(wellness.daysByDate))
    if (cached.metrics.length) marked.add(date);
  const meals = history.meals.filter((entry) => entry.date === selected);
  const activities = history.activities.filter(
    (entry) => entry.date === selected,
  );
  const goals = history.completedByDate[selected] ?? [];
  const entries =
    (day?.metrics.length ?? 0) +
    meals.length +
    activities.length +
    goals.length;
  const metrics = [...(day?.metrics ?? [])].sort(
    (a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type),
  );
  // Without calories from a watch, estimate them like the Dashboard does: resting (BMR) plus
  // walking. Today counts only the part of the day that has passed.
  const kcalEstimate = (() => {
    const steps = metrics.find((m) => m.type === "steps")?.value;
    const age = ageFromBirthDate(profile.birthDate);
    const height = profile.heightCm ?? 0,
      weight = profile.weightKg ?? 0;
    if (
      steps === undefined ||
      metrics.some((m) => m.type === "kcalBurned") ||
      age === undefined ||
      height <= 0 ||
      weight <= 0
    )
      return null;
    const bmr = bmrPerDay(weight, height, age, profile.sex);
    return (
      (selected === today ? bmrSoFar(bmr) : bmr) +
      activeKcal(steps, height, weight, profile.sex)
    );
  })();
  const score = day?.score.value ?? null;
  function metricValue(metric: Metric) {
    if (metric.type === "kcalBurned")
      return metric.value.toLocaleString() + " " + t("dashboard.kcalUnit");
    if (metric.type === "restingHeartRate") return metric.value + " bpm";
    if (metric.type === "distanceM") {
      const unit = wellness.preferences.distanceUnit;
      return (
        distanceFromKm(metric.value / 1000, unit).toFixed(2) +
        " " +
        t("wellness.unit." + unit)
      );
    }
    if (["breakfast", "lunch", "dinner"].includes(metric.type))
      return t("wellness.meal." + metric.value);
    if (metric.type === "mood" || metric.type === "energy")
      return `${metric.value}/5`;
    if (metric.type === "weightKg")
      return (
        weightFromKg(metric.value, wellness.preferences.weightUnit).toFixed(1) +
        " " +
        wellness.preferences.weightUnit
      );
    const unit =
      metric.type === "steps"
        ? t("dashboard.steps")
        : metric.type === "activeMinutes"
          ? t("calendarUi.minutes")
          : metric.type === "sleepHours"
            ? t("calendarUi.hours")
            : "ml";
    return metric.value.toLocaleString() + " " + unit;
  }
  return (
    <Screen title={t("calendarUi.title")}>
      <View
        style={[
          styles.calendar,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}
      >
        <View style={styles.navigation}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("calendarUi.previous")}
            onPress={() => setRangeOffset((offset) => offset - 1)}
            style={styles.arrow}
          >
            <DashText size={27} color={theme.accent}>
              ‹
            </DashText>
          </Pressable>
          <DashText
            size={16}
            weight="700"
            color={theme.text}
            style={{ flex: 1, textAlign: "center" }}
          >
            {dateLabel(from, { day: "numeric", month: "short" }) +
              " – " +
              dateLabel(to, {
                day: "numeric",
                month: "short",
                // The year only when it is not this year, so the range fits on one line.
                ...(to.slice(0, 4) === String(new Date().getFullYear())
                  ? {}
                  : { year: "numeric" }),
              })}
          </DashText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("calendarUi.next")}
            accessibilityState={{ disabled: rangeOffset === 0 }}
            disabled={rangeOffset === 0}
            onPress={() => setRangeOffset((offset) => Math.min(0, offset + 1))}
            style={[styles.arrow, { opacity: rangeOffset === 0 ? 0.3 : 1 }]}
          >
            <DashText size={27} color={theme.accent}>
              ›
            </DashText>
          </Pressable>
        </View>
        <View style={styles.grid}>
          {days.slice(0, 7).map((date) => (
            <View key={date} style={styles.cell}>
              <DashText size={11} weight="600" color={theme.textSecondary}>
                {dateLabel(date, { weekday: "narrow" })}
              </DashText>
            </View>
          ))}
        </View>
        <View style={styles.grid}>
          {days.map((date) => {
            const chosen = date === selected,
              future = date > today;
            return (
              <View key={date} style={styles.cell}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    dateLabel(date, { dateStyle: "full" }) +
                    (marked.has(date) ? ", " + t("calendarUi.recorded") : "")
                  }
                  accessibilityState={{ selected: chosen, disabled: future }}
                  disabled={future}
                  onPress={() => setSelected(date)}
                  style={[
                    styles.date,
                    {
                      backgroundColor: chosen ? theme.accent : "transparent",
                      borderColor:
                        date === today ? theme.accent : "transparent",
                      opacity: future ? 0.3 : 1,
                    },
                  ]}
                >
                  <DashText
                    size={13}
                    weight={chosen ? "800" : "600"}
                    color={chosen ? theme.onAccent : theme.text}
                  >
                    {Number(date.slice(-2))}
                  </DashText>
                  <View
                    style={[
                      styles.dot,
                      {
                        backgroundColor: marked.has(date)
                          ? chosen
                            ? theme.onAccent
                            : theme.accent
                          : "transparent",
                      },
                    ]}
                  />
                </Pressable>
              </View>
            );
          })}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setRangeOffset(0);
            setSelected(today);
          }}
          style={styles.today}
        >
          <DashText size={13} weight="700" color={theme.accent}>
            {t("calendarUi.today")}
          </DashText>
        </Pressable>
      </View>
      <View style={styles.navigation}>
        <View style={{ flex: 1, gap: 5 }}>
          <DashText
            size={19}
            weight="800"
            color={theme.text}
            accessibilityRole="header"
          >
            {dateLabel(selected, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </DashText>
          <DashText size={12} color={theme.textSecondary}>
            {t("calendarUi.count", { count: entries })}
          </DashText>
        </View>
        <Button
          label={t("wellness.quickTitle")}
          disabled={!day || wellness.loading}
          onPress={() => {
            setCheckInOpen(true);
          }}
        />
      </View>
      {checkInOpen && day ? (
        <QuickCheckIn
          key={`${wellness.accountId}:${selected}`}
          day={day}
          onClose={() => {
            setCheckInOpen(false);
            setRevision((value) => value + 1);
          }}
        />
      ) : null}
      {markers?.key === markerKey && markers.error ? (
        <DashText size={12} color={theme.danger}>
          {t("calendarUi.markerError")}
        </DashText>
      ) : null}
      {failed ? (
        <Button
          label={t("wellness.retrySync")}
          variant="secondary"
          onPress={() => {
            setRevision((value) => value + 1);
            void wellness.refresh();
          }}
        />
      ) : !day ? (
        <DashText size={13} color={theme.textSecondary}>
          {t("calendarUi.loading")}
        </DashText>
      ) : entries === 0 ? (
        <View
          style={[
            styles.empty,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <DashText size={15} color={theme.textSecondary}>
            {t("calendarUi.empty")}
          </DashText>
        </View>
      ) : null}
      {score !== null ? (
        <LogRow
          title={t("calendarUi.score")}
          value={score + "/100"}
          subtitle={t("calendarUi.scoreNote")}
        />
      ) : null}
      {metrics.map((metric) => (
        <LogRow
          key={metric.type}
          title={t("calendarUi.metric." + metric.type)}
          value={metricValue(metric)}
          subtitle={
            t(
              metric.source === "device"
                ? "wellness.fromPhone"
                : "wellness.manual",
            ) +
            " · " +
            t("calendarUi.updated") +
            " " +
            formatTime(new Date(metric.updatedAt), wellness.preferences, locale)
          }
          local={wellness.pendingDrafts.some(
            (draft) => draft.date === selected,
          )}
        />
      ))}
      {kcalEstimate !== null ? (
        <LogRow
          title={t("calendarUi.kcalEstimate")}
          value={Math.round(kcalEstimate).toLocaleString() + " " + t("dashboard.kcalUnit")}
          subtitle={t("calendarUi.kcalEstimateNote")}
        />
      ) : null}
      {meals.map((entry) => (
        <LogRow
          key={"meal" + entry.id}
          title={
            entry.label ||
            (entry.recipeId
              ? t("recipes." + entry.recipeId + ".name")
              : t("calendarUi.meal." + entry.kind))
          }
          value={
            entry.vegPortions > 0
              ? t("calendarUi.veg", { count: entry.vegPortions })
              : t("calendarUi.recorded")
          }
          subtitle={t("calendarUi.localDate")}
          local
        />
      ))}
      {activities.map((entry) => (
        <LogRow
          key={"activity" + entry.id}
          title={t("activities." + entry.activityId + ".name")}
          value={entry.minutes + " " + t("calendarUi.minutes")}
          subtitle={t("calendarUi.localDate")}
          local
        />
      ))}
      {goals.map((goal) => (
        <LogRow
          key={"goal" + goal}
          title={t("calendarUi.goal." + goal, { defaultValue: goal })}
          value={t("calendarUi.completed")}
          subtitle={t("calendarUi.localDate")}
          local
        />
      ))}
      <DashText size={11} color={theme.textSecondary}>
        {t("calendarUi.note")}
      </DashText>
    </Screen>
  );
}
function LogRow({
  title,
  value,
  subtitle,
  local,
}: {
  title: string;
  value: string;
  subtitle: string;
  local?: boolean;
}) {
  const theme = useTheme();
  const { t } = useTranslation();
  return (
    <View
      style={[
        styles.log,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}
    >
      <View style={[styles.stripe, { backgroundColor: theme.accent }]} />
      <View style={{ flex: 1, gap: 6 }}>
        <DashText size={15} weight="700" color={theme.text}>
          {title}
        </DashText>
        <DashText size={12} color={theme.textSecondary}>
          {subtitle}
        </DashText>
        {local ? (
          <DashText size={10} color={theme.accent}>
            {t("calendarUi.local")}
          </DashText>
        ) : null}
      </View>
      <DashText
        size={16}
        weight="800"
        color={theme.accent}
        style={{ maxWidth: "42%", textAlign: "right" }}
      >
        {value}
      </DashText>
    </View>
  );
}
const styles = StyleSheet.create({
  calendar: { borderWidth: 1, borderRadius: 24, padding: 10, gap: 8 },
  navigation: { flexDirection: "row", alignItems: "center", gap: 6 },
  arrow: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: {
    width: "14.285714%",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 28,
  },
  date: {
    width: "100%",
    minHeight: 48,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  dot: { width: 4, height: 4, borderRadius: 2 },
  today: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  log: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stripe: { width: 4, alignSelf: "stretch", borderRadius: 2 },
  empty: { padding: 24, borderRadius: 20, borderWidth: 1 },
});

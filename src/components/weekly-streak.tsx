import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useTheme } from "@/hooks/use-theme";
import { useWellness } from "@/state/wellness-state";
import { dateInZone } from "@/lib/units";
import { api } from "@/lib/api";
import type { Day } from "@/lib/wellness-model";
import { DashText } from "./dash-text";
import { BottomSheet } from "./bottom-sheet";
import { ThemedText } from "./themed-text";

export function WeeklyStreak() {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const wellness = useWellness();
  const today = dateInZone(wellness.preferences.timeZone);
  const [week, setWeek] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [records, setRecords] = useState<Record<string, Day>>({});
  const [failed, setFailed] = useState(false);
  const [loadedWeek, setLoadedWeek] = useState("");
  const locale = i18n.language === "zh-Hant" ? "zh-HK" : "en-GB";
  const dates = useMemo(() => {
    const start = new Date(today + "T12:00:00Z");
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7) + week * 7);
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + index);
      return { date, key: date.toISOString().slice(0, 10) };
    });
  }, [today, week]);
  useEffect(() => {
    let active = true;
    Promise.all(dates.filter(({ key }) => key <= today).map(async ({ key }) => {
      try { return await api<Day>("/health/day?date=" + key, { auth: true }); }
      catch { return null; }
    })).then((days) => {
      if (!active) return;
      setRecords(Object.fromEntries(days.filter((day): day is Day => day !== null).map(day => [day.date, day])));
      setFailed(days.some(day => day === null));
      setLoadedWeek(dates[0].key);
    });
    return () => { active = false; };
  }, [dates, today, wellness.day]);
  const loading = loadedWeek !== dates[0].key;
  const day = selected === today ? wellness.day : selected && !loading ? records[selected] : null;
  return <View style={styles.section}>
    <View style={styles.heading}>
      <DashText size={21} weight="800" color={theme.text} accessibilityRole="header">{t("dashboard.weeklyStreak")}</DashText>
      <View style={styles.arrows}>
        <Pressable accessibilityRole="button" accessibilityLabel={t("dashboard.previousWeek")} onPress={() => setWeek(value => value - 1)} style={styles.arrow}><DashText color={theme.accent} size={24}>‹</DashText></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t("dashboard.nextWeek")} disabled={week === 0} onPress={() => setWeek(value => Math.min(0, value + 1))} style={[styles.arrow, {opacity: week === 0 ? 0.3 : 1}]}><DashText color={theme.accent} size={24}>›</DashText></Pressable>
      </View>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dates}>
      {dates.map(({ date, key }) => {
        const highlighted = key === (selected ?? today);
        const recorded = (key === today ? wellness.day : !loading ? records[key] : null)?.metrics.length;
        const color = highlighted ? theme.onAccent : theme.text;
        return <Pressable key={key} accessibilityRole="button" accessibilityLabel={date.toLocaleDateString(locale, {dateStyle: "full", timeZone: "UTC"})} accessibilityState={{selected: highlighted, disabled: key > today}} disabled={key > today} onPress={() => setSelected(key)} style={[styles.pill, {backgroundColor: highlighted ? theme.accent : theme.backgroundElement, borderColor: highlighted ? theme.accent : theme.border, opacity: key > today ? 0.4 : 1}]}>
          <View style={[styles.dot, {backgroundColor: recorded ? (highlighted ? theme.onAccent : theme.accent) : "transparent"}]} />
          <DashText size={11} weight="600" color={color}>{date.toLocaleDateString(locale, {weekday: "short", timeZone: "UTC"})}</DashText>
          <DashText size={18} weight="800" color={color}>{date.getUTCDate()}</DashText>
        </Pressable>;
      })}
    </ScrollView>
    {failed && !loading ? <ThemedText type="small" themeColor="textSecondary">{t("dashboard.streakUnavailable")}</ThemedText> : null}
    {selected ? <BottomSheet title={selected} onClose={() => setSelected(null)}>
      {loading && !day ? <ThemedText>{t("dashboard.streakLoading")}</ThemedText> : !day ? <ThemedText>{t("dashboard.streakUnavailable")}</ThemedText> : <>
        <ThemedText>{day.metrics.length ? t("dashboard.recordedDay") : t("wellness.noData")}</ThemedText>
        <ThemedText>{t("wellness.scoreTitle")}: {day.score.value ?? "—"}</ThemedText>
      </>}
    </BottomSheet> : null}
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 10 }, heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }, arrows: { flexDirection: "row" }, arrow: { width: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  dates: { gap: 10, paddingVertical: 2 }, pill: { minWidth: 48, minHeight: 86, paddingHorizontal: 8, paddingVertical: 10, borderRadius: 28, borderWidth: 1, alignItems: "center", justifyContent: "center", gap: 5 }, dot: { width: 5, height: 5, borderRadius: 3 },
});
